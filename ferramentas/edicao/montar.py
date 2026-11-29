"""Montagem dos micro dramas @CANAL_B (Flow → vídeo final).

Uso (rodar de dentro da pasta do episódio, ex. EP01/):
    python edicao/montar.py edicao/ep01.json

Faz: corte por fala (words.json do whisper) → upscale 1080x1920 → zoom de ênfase → volume igualado por clipe →
legenda palavra a palavra (ASS) → SFX na palavra → tela preta "COMENTE PARTE 2" com pop → marca d'água subindo →
master -14 LUFS → versão Publer ≤ 30 MB → prancha.
Config por episódio: segmentos (clip, texto corrigido, in/out, zoom, sfx), palavras-chave, final.
"""
import json, os, re, subprocess, sys

FONTS = 'C\\:/Windows/Fonts'
W, H, FPS = 1080, 1920, 30
TMP = 'edicao/tmp'


def run(cmd, capture=False):
    r = subprocess.run(cmd, capture_output=True, text=True, encoding='utf-8', errors='replace')
    if r.returncode != 0:
        sys.exit('FALHOU: ' + ' '.join(cmd)[:400] + '\n' + r.stderr[-2500:])
    return r.stderr if capture else None


def dur(path):
    return float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', path],
                                capture_output=True, text=True).stdout.strip())


_ENV = {}


def envelope(path):
    """RMS da faixa de voz (300–3400 Hz) a cada 10 ms."""
    if path not in _ENV:
        import numpy as np
        raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-ac', '1', '-ar', '16000',
                              '-af', 'highpass=f=300,lowpass=f=3400', '-f', 's16le', '-'], capture_output=True).stdout
        y = np.frombuffer(raw, np.int16).astype(np.float32) / 32768
        n = len(y) // 160
        rms = np.sqrt((y[:n * 160].reshape(n, 160) ** 2).mean(1))
        _ENV[path] = np.convolve(rms, np.ones(6) / 6, 'same')  # média de 60 ms: ignora tique de relógio/clique
    return _ENV[path]


def fix_words(ws, path):
    """whisper estica palavras pra trás (engole a pausa): acha o início real da fala pela energia da voz."""
    import numpy as np
    env = envelope(path)
    spans = np.concatenate([env[int(w['s'] * 100):int(w['e'] * 100)] for w in ws] or [env])
    thr = 0.2 * float(np.percentile(spans, 90))
    out = []
    for w in ws:
        s, e = w['s'], w['e']
        maxd = 0.07 * len(w['w']) + 0.18
        if e - s > maxd:
            seg = env[int(s * 100):max(int(s * 100) + 1, int((e - 0.08) * 100))]
            idx = np.nonzero(seg > thr)[0]
            s = s + idx[0] / 100 - 0.03 if len(idx) else e - maxd
            s = max(w['s'], min(s, e - 0.12))
        out.append(dict(w=w['w'], s=s, e=e))
    return out


def loudness(path, ss, t):
    err = run(['ffmpeg', '-hide_banner', '-ss', f'{ss:.3f}', '-t', f'{t:.3f}', '-i', path, '-vn',
               '-af', 'loudnorm=print_format=json', '-f', 'null', '-'], capture=True)
    return float(json.loads(err[err.rindex('{'):err.rindex('}') + 1])['input_i'])


def sfx_path(cfg, sid):
    kind, name = sid.split(':', 1)
    base = cfg['sfx_dirs'][kind]
    assert 'meme' not in name and 'musica-protegida' not in name and 'evitar' not in name, sid
    return os.path.join(base, name + '.wav')


def ass_time(x):
    x = max(0, x); h = int(x // 3600); m = int(x % 3600 // 60); s = x % 60
    return f'{h}:{m:02d}:{s:05.2f}'


def main(cfg_path):
    cfg = json.load(open(cfg_path, encoding='utf-8'))
    words = json.load(open(cfg['words'], encoding='utf-8'))
    os.makedirs(TMP, exist_ok=True); os.makedirs(os.path.dirname(cfg['saida']), exist_ok=True)
    kw = {k.lower() for k in cfg['palavras_chave']}
    segs, events, sfx_ev, t0 = [], [], [], 0.0
    inicio = []  # início de cada segmento na timeline (pra alinhar a música)
    palavra_t = []  # início de cada palavra da legenda, por segmento (pra prender o texto do topo numa palavra)

    for i, sg in enumerate(cfg['segmentos']):
        inicio.append(t0)
        clip = os.path.join(cfg['clips_dir'], sg['clip'] + '.mp4')
        ws = fix_words(words[sg['clip'] + '.mp4'], clip)
        pad_in, pad_out = sg.get('pad_in', cfg['pad_in']), sg.get('pad_out', cfg['pad_out'])
        a_in = sg['in'] if 'in' in sg else ws[0]['s'] - sg.get('pre_silencio', pad_in)
        a_out = sg['out'] if 'out' in sg else ws[-1]['e'] + pad_out
        a_in, a_out = max(0.0, a_in), min(dur(clip), a_out)
        d = a_out - a_in
        vsrc = sg.get('video', {})
        vclip = os.path.join(cfg['clips_dir'], vsrc.get('clip', sg['clip']) + '.mp4')
        v_in = vsrc.get('in', a_in)
        d = min(d, dur(vclip) - v_in)

        # --- pausas internas cortadas ("cortes": [[a,b],...] em tempo do clipe); cada corte dá um punch-in de 8%
        pieces, cur = [], a_in
        for a, b in sorted(sg.get('cortes', [])):
            pieces.append((cur, a)); cur = b
        pieces.append((cur, a_in + d))

        def tmap(x):  # tempo do clipe -> tempo dentro do segmento
            acc = 0.0
            for a, b in pieces:
                if x <= b:
                    return acc + max(0.0, x - a)
                acc += b - a
            return acc

        # --- vídeo: upscale + zoom suave
        z = sg.get('zoom')
        dd = sum(b - a for a, b in pieces)
        if z:
            z0, z1, ax, ay, nfr = z.get('desde', 1.0), z['to'], z['ax'], z['ay'], max(1, int(dd * FPS))
            ze = f"{z0}+({z1}-{z0})*(0.5-0.5*cos(PI*min(on/{nfr},1)))"
            vpost = (f"scale={W*2}:{H*2}:flags=lanczos,"
                     f"zoompan=z='{ze}':x='(iw-iw/zoom)*{ax}':y='(ih-ih/zoom)*{ay}':d=1:s={W}x{H}:fps={FPS},setsar=1")
        else:
            vpost = f"scale={W}:{H}:flags=lanczos,setsar=1"
        if sg.get('apagar'):  # legenda que o Flow queimou no clipe: [x, y, w, h] em px do clipe 720x1280
            vpost = 'delogo=x={}:y={}:w={}:h={},'.format(*sg['apagar']) + vpost
        if sg.get('espelhar'):  # continuidade (ex.: marca de batom no mesmo lado)
            vpost = 'hflip,' + vpost
        # --- áudio: volume igualado pela fala
        li = loudness(clip, a_in, d)
        gain = max(-10, min(12, -18 - li))
        if not sg['texto']:  # plano sem fala: não puxar o ruído de fundo pra cima
            gain = min(gain, sg.get('ganho_max', 0))
        afin = (f"aresample=48000,aformat=channel_layouts=stereo,volume={gain:.2f}dB,"
                f"afade=t=in:d=0.03,afade=t=out:st={max(0, dd - 0.09):.3f}:d=0.09")
        fc = []
        for k, (a, b) in enumerate(pieces):
            ra, rb = a - a_in, b - a_in
            punch = '' if (k == 0 or z) else (f",scale={int(720*1.08)}:{int(1280*1.08)}:flags=lanczos,"
                                              f"crop=720:1280:(iw-720)/2:(ih-1280)*0.4")
            fc.append(f"[0:v]trim=start={ra + v_in - a_in:.3f}:end={rb + v_in - a_in:.3f},setpts=PTS-STARTPTS,fps={FPS}{punch}[v{k}]")
            fc.append(f"[1:a]atrim=start={ra:.3f}:end={rb:.3f},asetpts=PTS-STARTPTS,afade=t=in:d=0.01[a{k}]")
        n = len(pieces)
        fc.append(''.join(f'[v{k}][a{k}]' for k in range(n)) + f'concat=n={n}:v=1:a=1[vc][ac]')
        fc.append(f'[vc]{vpost}[v]'); fc.append(f'[ac]{afin}[a]')
        out = f'{TMP}/seg{i:02d}.mkv'
        run(['ffmpeg', '-y', '-v', 'error', '-ss', f'{a_in:.3f}', '-t', f'{d + abs(v_in - a_in) + 0.1:.3f}', '-i', vclip,
             '-ss', f'{a_in:.3f}', '-t', f'{d:.3f}', '-i', clip,
             '-filter_complex', ';'.join(fc), '-map', '[v]', '-map', '[a]',
             '-c:v', 'libx264', '-crf', '16', '-preset', 'fast', '-pix_fmt', 'yuv420p', '-c:a', 'pcm_s16le', out]
            if v_in == a_in else
            ['ffmpeg', '-y', '-v', 'error', '-ss', f'{v_in:.3f}', '-t', f'{d:.3f}', '-i', vclip,
             '-ss', f'{a_in:.3f}', '-t', f'{d:.3f}', '-i', clip,
             '-filter_complex', f'[0:v]fps={FPS},{vpost}[v];[1:a]{afin}[a]', '-map', '[v]', '-map', '[a]',
             '-c:v', 'libx264', '-crf', '16', '-preset', 'fast', '-pix_fmt', 'yuv420p', '-c:a', 'pcm_s16le', out])
        d = dur(out)

        # --- planos de reação (L-cut): a voz continua, a imagem vira o rosto de quem ouve
        #     "reacoes": [{"at": tempo no clipe desta fala, "dur": 1-2 s, "clip": "Video_XX", "in": trecho SEM fala}]
        for r_i, r in enumerate(sg.get('reacoes', [])):
            T = tmap(r['at']); rd = (d - T) if r.get('ate_fim') else min(r['dur'], d - T - 0.05)  # ate_fim: reação emenda direto no próximo plano, sem piscar o falante
            rclip = os.path.join(cfg['clips_dir'], r['clip'] + '.mp4')
            tmp = f'{TMP}/seg{i:02d}_r{r_i}.mkv'
            run(['ffmpeg', '-y', '-v', 'error', '-i', out, '-ss', f"{r['in']:.3f}", '-t', f'{rd:.3f}', '-i', rclip,
                 '-filter_complex', f"[1:v]fps={FPS},scale={W}:{H}:flags=lanczos,setsar=1,setpts=PTS-STARTPTS+{T:.3f}/TB[r];"
                                    f"[0:v][r]overlay=enable='between(t,{T:.3f},{T + rd:.3f})':eof_action=pass[v]",
                 '-map', '[v]', '-map', '0:a', '-c:v', 'libx264', '-crf', '16', '-preset', 'fast', '-pix_fmt', 'yuv420p',
                 '-c:a', 'copy', tmp])
            os.replace(tmp, out)

        # --- fusão na troca de cena ("fusao": segundos): o último quadro do plano anterior some por cima deste.
        #     Não mexe na duração nem no áudio (a timeline continua sendo concat simples).
        if sg.get('fusao') and segs:
            fd_, fr, tmp = float(sg['fusao']), f'{TMP}/fus{i:02d}.png', f'{TMP}/seg{i:02d}_f.mkv'
            run(['ffmpeg', '-y', '-v', 'error', '-sseof', '-0.15', '-i', segs[-1], '-frames:v', '1', '-update', '1', fr])
            run(['ffmpeg', '-y', '-v', 'error', '-i', out, '-loop', '1', '-t', f'{fd_:.3f}', '-i', fr,
                 '-filter_complex', f"[1:v]fps={FPS},format=yuva420p,fade=t=out:st=0:d={fd_:.3f}:alpha=1[f];[0:v][f]overlay=eof_action=pass[v]",
                 '-map', '[v]', '-map', '0:a', '-c:v', 'libx264', '-crf', '16', '-preset', 'fast', '-pix_fmt', 'yuv420p', '-c:a', 'copy', tmp])
            os.replace(tmp, out)

        # --- legenda: texto corrigido do roteiro, tempos do whisper
        toks = sg['texto'].split()
        if len(toks) == len(ws):
            tt = [(w['s'], w['e']) for w in ws]
        else:  # contagem diferente: distribui pelo tamanho das palavras
            S, E = ws[0]['s'], ws[-1]['e']; L = sum(len(x) for x in toks); acc = S; tt = []
            for x in toks:
                dd = (E - S) * len(x) / L; tt.append((acc, acc + dd)); acc += dd
        starts = [t0 + tmap(s) for s, _ in tt]
        palavra_t.append(starts)
        for k, tok in enumerate(toks):
            st = starts[k]
            en = starts[k + 1] if k + 1 < len(toks) else t0 + tmap(tt[k][1]) + 0.35
            en = min(en, t0 + d - 0.02, st + 1.2) if k + 1 == len(toks) else min(en, st + 1.2)
            if en <= st + 0.05:
                continue
            txt = re.sub(r'[,.…;:]', '', tok).upper()
            plain = re.sub(r'[^\wÀ-ÿ]', '', tok).lower()
            col = r'{\c&H00FFFF&}' if plain in kw else ''
            pos = f"\\an2\\pos(540,{sg['legenda_y']})" if 'legenda_y' in sg else ''  # em close, legenda mais baixa
            events.append((st, en, '{' + pos + r'\fscx82\fscy82\t(0,80,\fscx100\fscy100)}' + col + txt, 0))
        for s in sg.get('sfx', []):
            at = t0 + (starts[s['word']] + s.get('offset', 0) - t0 if 'word' in s else s['at'])
            sfx_ev.append((max(0, at), sfx_path(cfg, s['id']), s.get('db', -10)))
        segs.append(out); print(f"{sg['clip']}: {a_in:.2f}-{a_in + d:.2f} ({d:.2f}s) ganho {gain:+.1f} dB  -> {t0:.2f}")
        t0 += d

    # --- texto de edição no alto do quadro 1 (Vico, 23/11 Pão de Queijo): "texto_topo": [{"texto", "de", "ate"|"ate_saida",
    #     "y", "fs", "cor"}]; "de" = segundos da timeline ou [segmento, palavra] (entra na palavra falada);
    #     "ate_saida" = segundo do vídeo FINAL (já com a velocidade). \an8: y é o topo da linha. Camada 2, por cima da legenda.
    v = float(cfg.get('velocidade', 1.0))
    for tt in cfg.get('texto_topo', []):
        de = tt['de']
        st = palavra_t[de[0]][de[1]] + tt.get('offset', 0) if isinstance(de, list) else float(de)
        b0 = inicio[int(cfg.get('velocidade_desde', 0))]
        en = b0 + (tt['ate_saida'] - b0) * v if 'ate_saida' in tt else float(tt['ate'])
        ov = (r'{\an8\pos(540,%d)\fs%d\bord%d\shad3\1c%s\fscx82\fscy82\t(0,90,\fscx100\fscy100)\fad(0,150)}'
              % (tt.get('y', 220), tt.get('fs', 64), tt.get('bord', 8), tt.get('cor', '&HFFFFFF&')))
        events.append((st, en, ov + tt['texto'], 2))

    # --- velocidade (Herança EP01 saiu a 1,1x): acelera voz e imagem de todos os segmentos juntos (atempo mantém o tom).
    #     Legenda, SFX, música, camas e tela final continuam em tempo real: os tempos é que são divididos por v.
    if abs(v - 1.0) > 1e-3:
        # "velocidade_desde": 1 deixa a capa (1 quadro, segmento 0) fora: no filtro fps ela se perdia (a troca de formato
        # yuvj→yuv reinicia o filtro e o 1º quadro some). O tempo antes de 'base' não muda; depois, encolhe por v.
        k0 = int(cfg.get('velocidade_desde', 0)); base = inicio[k0]
        sc = lambda x: x if x <= base else base + (x - base) / v
        with open(f'{TMP}/lista_corpo.txt', 'w', encoding='utf-8') as f:
            f.writelines(f"file '{os.path.abspath(s)}'\n" for s in segs[k0:])
        run(['ffmpeg', '-y', '-v', 'error', '-f', 'concat', '-safe', '0', '-i', f'{TMP}/lista_corpo.txt', '-c', 'copy', f'{TMP}/corpo.mkv'])
        run(['ffmpeg', '-y', '-v', 'error', '-i', f'{TMP}/corpo.mkv', '-filter_complex',
             f'[0:v]setpts=PTS/{v},fps={FPS}[v];[0:a]atempo={v}[a]', '-map', '[v]', '-map', '[a]',
             '-c:v', 'libx264', '-crf', '16', '-preset', 'fast', '-pix_fmt', 'yuv420p', '-c:a', 'pcm_s16le', f'{TMP}/corpo_v.mkv'])
        segs = segs[:k0] + [f'{TMP}/corpo_v.mkv']
        events = [(sc(s), sc(e), t, l) for s, e, t, l in events]
        sfx_ev = [(sc(at), p, db) for at, p, db in sfx_ev]
        inicio = [sc(x) for x in inicio]
        print(f'velocidade {v}x desde o segmento {k0}: {t0:.2f}s -> {sc(t0):.2f}s (corpo {dur(segs[-1]):.2f}s)')
        t0 = sc(t0)

    # --- tela final
    fd = cfg['final']['dur']; fout = f'{TMP}/final.mkv'
    fundo = cfg['final'].get('fundo')  # quadro congelado no lugar da tela preta (Cabelo de Maçã, 25/11)
    vin = ['-loop', '1', '-t', str(fd), '-i', fundo] if fundo else ['-f', 'lavfi', '-i', f'color=black:s={W}x{H}:r={FPS}:d={fd}']
    vf = ['-vf', f'scale={W}:{H},fps={FPS},eq=brightness=-0.12'] if fundo else []
    run(['ffmpeg', '-y', '-v', 'error'] + vin + ['-f', 'lavfi', '-i', 'anullsrc=r=48000:cl=stereo', '-t', str(fd)] + vf +
        ['-c:v', 'libx264', '-crf', '16', '-preset', 'fast', '-pix_fmt', 'yuv420p', '-c:a', 'pcm_s16le', fout])
    segs.append(fout)
    # máquina de escrever (técnica do hit DIAMANTE): texto branco centralizado, letra a letra, com clique de tecla.
    # As letras ainda não "digitadas" já estão no lugar, transparentes, pra o texto não andar.
    linhas = cfg['final']['texto'].split('|') if '|' in cfg['final']['texto'] else cfg['final']['texto'].split(' ', 1) if cfg['final'].get('quebra', True) and ' ' in cfg['final']['texto'] else [cfg['final']['texto']]
    full = '\n'.join(linhas)
    passo, ini = cfg['final'].get('passo', 0.08), t0 + 0.25
    chars = [c for c in full]
    k_vis = 0
    for k, c in enumerate(chars):
        if c in ' \n':
            continue
        k_vis += 1
        st = ini + (k_vis - 1) * passo
        nxt = [j for j in range(k + 1, len(chars)) if chars[j] not in ' \n']
        en = ini + k_vis * passo if nxt else t0 + fd
        vis = full[:k + 1].replace('\n', r'\N'); rest = full[k + 1:].replace('\n', r'\N')
        events.append((st, en, r'{\an5\pos(540,900)\fs150\bord0\shad0\fsp4}' + vis + (r'{\alpha&HFF&}' + rest if rest else ''), 1))
        sfx_ev.append((st, os.path.join(cfg['sfx_dirs']['synth'], 'tecla.wav'), cfg['final'].get('db_tecla', -14)))
    for s in cfg['final'].get('sfx', []):
        sfx_ev.append((max(0, t0 + s['at']), sfx_path(cfg, s['id']), s.get('db', -8)))
    total = t0 + fd

    # --- concat
    with open(f'{TMP}/lista.txt', 'w', encoding='utf-8') as f:
        f.writelines(f"file '{os.path.abspath(s)}'\n" for s in segs)
    run(['ffmpeg', '-y', '-v', 'error', '-f', 'concat', '-safe', '0', '-i', f'{TMP}/lista.txt', '-c', 'copy', f'{TMP}/timeline.mkv'])

    # --- legenda ASS
    head = ('[Script Info]\nScriptType: v4.00+\nPlayResX: 1080\nPlayResY: 1920\nWrapStyle: 2\n\n'
            '[V4+ Styles]\nFormat: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, '
            'Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding\n'
            'Style: W,Arial Black,84,&H00FFFFFF,&H00FFFFFF,&H00000000,&H64000000,0,0,0,0,100,100,1,0,1,7,2,2,40,40,560,1\n\n'
            '[Events]\nFormat: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text\n')
    with open(f'{TMP}/legenda.ass', 'w', encoding='utf-8') as f:
        f.write(head)
        for s, e, t, layer in events:
            f.write(f'Dialogue: {layer},{ass_time(s)},{ass_time(e)},W,,0,0,0,,{t}\n')

    # --- mix SFX + master
    inputs, fc, labels = ['-i', f'{TMP}/timeline.mkv'], [], ['[0:a]']
    for k, (at, p, db) in enumerate(sorted(sfx_ev)):
        inputs += ['-i', p]; ms = int(at * 1000)
        fc.append(f'[{k + 1}:a]aresample=48000,aformat=channel_layouts=stereo,volume={db}dB,adelay={ms}|{ms}[s{k}]'); labels.append(f'[s{k}]')
    fim_segs = t0  # fim do último segmento (antes da tela final)
    seg_t = lambda n: inicio[n] if n < len(inicio) else fim_segs

    # --- cama de ambiente por lugar (DE-43): "camas": [{"de": seg, "ate": seg, "src": arquivo, "ss": s, "t": s, "db": -26}]
    #     o trecho [ss, ss+t] do src (pode ser um plano mudo do próprio clipe) toca em loop debaixo dos segmentos de..ate
    for c_i, cm in enumerate(cfg.get('camas', [])):
        a, b = seg_t(cm['de']), seg_t(cm['ate'] + 1)
        loop = f'{TMP}/cama{c_i}.wav'
        run(['ffmpeg', '-y', '-v', 'error', '-ss', f"{cm.get('ss', 0):.3f}", '-t', f"{cm.get('t', 4):.3f}", '-i', cm['src'],
             '-vn', '-ac', '2', '-ar', '48000', '-af', 'afade=t=in:d=0.05,areverse,afade=t=in:d=0.05,areverse', loop])
        inputs += ['-stream_loop', '-1', '-i', loop]
        k = sum(1 for x in inputs if x == '-i') - 1  # índice da entrada no ffmpeg
        fc.append(f"[{k}:a]atrim=0:{b - a:.3f},volume={cm.get('db', -26)}dB,afade=t=in:d=0.3,"
                  f"afade=t=out:st={max(0, b - a - 0.3):.3f}:d=0.3,adelay={int(a * 1000)}|{int(a * 1000)}[cama{c_i}]")
        labels.append(f'[cama{c_i}]')
        print(f"cama {c_i}: {a:.2f}-{b:.2f}s  ({os.path.basename(cm['src'])} {cm.get('ss', 0)}+{cm.get('t', 4)}s, {cm.get('db', -26)} dB)")

    def janelas_silencio(mu):
        """'silencios': [{"seg": N, "antes": 0.8, "volta": 0.0}] -> música some 'antes' s antes do seg N e volta 'volta' s depois (DE-38)."""
        out = ''
        for sl in mu.get('silencios', []):
            A = seg_t(sl['seg']) - sl.get('antes', 0.8); B = seg_t(sl['seg']) + sl.get('volta', 0.0)
            out += f",volume='min(1,max(0,({A:.3f}-t)/0.15))+min(1,max(0,(t-{B:.3f})/0.3))':eval=frame"
        return out

    mu = cfg.get('musica')
    if mu:  # o "drop" da faixa cai no início do segmento "alinhar_seg"; a música abaixa sozinha debaixo da voz
        mb = mu.get('troca')  # faixa B na virada (DE-40): {"path", "seg", "drop", "db", "respiro": 0.5}
        off = mu['drop'] - inicio[mu['alinhar_seg']] - mu.get('ajuste', 0)
        atraso = int(max(0, -off) * 1000)
        inputs += ['-ss', f'{max(0, off):.3f}', '-i', mu['path']]; mi = sum(1 for x in inputs if x == '-i') - 1
        fc.append(f"[0:a]asplit={3 if mb else 2}[voz][key]" + ('[key2]' if mb else ''))
        fim_a = (seg_t(mb['seg']) - mb.get('respiro', 0.5)) if mb else total
        fc.append(f"[{mi}:a]aresample=48000,aformat=channel_layouts=stereo,volume={mu['db']}dB,adelay={atraso}|{atraso},"
                  f"afade=t=in:d=0.4,afade=t=out:st={fim_a - 0.8:.3f}:d=0.8{janelas_silencio(mu)}[mu0]")
        fc.append(f"[mu0][key]sidechaincompress=threshold={mu.get('thr', 0.03)}:ratio={mu.get('ratio', 6)}:attack=20:release=450[mu]")
        labels[0] = '[voz]'; labels.append('[mu]')
        print(f"musica: começa em {max(0, off):.2f}s da faixa, atraso {atraso} ms, drop em {inicio[mu['alinhar_seg']]:.2f}s do vídeo"
              + (f", some em {fim_a:.2f}s" if mb else ''))
        if mb:
            tb = seg_t(mb['seg'])
            inputs += ['-ss', f"{mb.get('drop', 0):.3f}", '-i', mb['path']]; mj = sum(1 for x in inputs if x == '-i') - 1
            fc.append(f"[{mj}:a]aresample=48000,aformat=channel_layouts=stereo,volume={mb.get('db', mu['db'])}dB,"
                      f"afade=t=in:d=0.15,adelay={int(tb * 1000)}|{int(tb * 1000)},afade=t=out:st={total - 0.8:.3f}:d=0.8"
                      f"{janelas_silencio(mb)}[mb0]")
            fc.append(f"[mb0][key2]sidechaincompress=threshold={mu.get('thr', 0.03)}:ratio={mu.get('ratio', 6)}:attack=20:release=450[mb]")
            labels.append('[mb]')
            print(f"musica B: entra em {tb:.2f}s ({os.path.basename(mb['path'])} desde {mb.get('drop', 0)}s)")
    mix = ''.join(labels) + f'amix=inputs={len(labels)}:normalize=0:duration=first[mx]'
    wm = (f"drawtext=fontfile='{FONTS}/arialbd.ttf':text='{cfg['marca']}':fontsize=56:fontcolor=white@0.35:"
          f"x=(w-text_w)/2:y=mod(t*120\\,h+text_h)-text_h")   # desce do topo (o dono 18/11)
    vchain = f"[0:v]subtitles={TMP}/legenda.ass:fontsdir='{FONTS}',{wm}[v]"
    # 1ª passada: medir loudness do mix
    meas = run(['ffmpeg', '-hide_banner'] + inputs + ['-filter_complex', ';'.join(fc + [mix, '[mx]loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json[a]']),
                '-map', '[a]', '-f', 'null', '-'], capture=True)
    m = json.loads(meas[meas.rindex('{'):meas.rindex('}') + 1])
    ln = (f"loudnorm=I=-14:TP=-1.5:LRA=11:measured_I={m['input_i']}:measured_TP={m['input_tp']}:measured_LRA={m['input_lra']}:"
          f"measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true,aresample=48000")
    # Vico 22/11: o loudnorm no MESMO grafo que o vídeo fazia o MP4 perder ~0,7 s do começo do áudio (start_time 0,71 s;
    # o Ovo v2 saiu com 0,76 s) e a máquina de escrever do fim. Mix primeiro num WAV (só áudio), depois junta com o vídeo.
    run(['ffmpeg', '-y', '-v', 'error'] + inputs + ['-filter_complex', ';'.join(fc + [mix, f'[mx]{ln}[a]']),
         '-map', '[a]', '-c:a', 'pcm_s16le', f'{TMP}/mix.wav'])
    run(['ffmpeg', '-y', '-v', 'error', '-i', f'{TMP}/timeline.mkv', '-i', f'{TMP}/mix.wav', '-filter_complex', vchain,
         '-map', '[v]', '-map', '1:a', '-c:v', 'libx264', '-crf', '18', '-preset', 'medium', '-pix_fmt', 'yuv420p',
         '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', cfg['saida']])
    # --- versão Publer ≤ 30 MB
    D = dur(cfg['saida']); size = os.path.getsize(cfg['saida'])
    if size <= 29.5e6:
        run(['ffmpeg', '-y', '-v', 'error', '-i', cfg['saida'], '-c', 'copy', cfg['saida_publer']])
    else:
        # áudio copiado do master (Vico 22/11): recodificar o AAC a 160k passava o pico de 0 dBTP
        vb = int((28.5e6 * 8 / D - 200e3) / 1000)
        run(['ffmpeg', '-y', '-v', 'error', '-i', cfg['saida'], '-c:v', 'libx264', '-b:v', f'{vb}k', '-maxrate', f'{int(vb*1.5)}k',
             '-bufsize', f'{vb*2}k', '-preset', 'medium', '-pix_fmt', 'yuv420p', '-c:a', 'copy', '-movflags', '+faststart', cfg['saida_publer']])
    # --- prancha (1 quadro a cada 2 s)
    pr = os.path.join(os.path.dirname(cfg['saida']), 'prancha.jpg')
    n = int(D // 2) + 1; cols = 8; rows = (n + cols - 1) // cols
    run(['ffmpeg', '-y', '-v', 'error', '-i', cfg['saida'], '-vf',
         f"select='isnan(prev_selected_t)+gte(t-prev_selected_t\\,2)',scale=216:384,drawtext=fontfile='{FONTS}/arialbd.ttf':text='%{{pts\\:hms}}':fontsize=18:fontcolor=yellow:borderw=2:x=4:y=4,tile={cols}x{rows}",
         '-frames:v', '1', '-q:v', '3', pr])
    print(f'TOTAL {D:.2f}s  ({total:.2f} previsto)  {size/1e6:.1f} MB  publer {os.path.getsize(cfg["saida_publer"])/1e6:.1f} MB  SFX {len(sfx_ev)}')


if __name__ == '__main__':
    main(sys.argv[1] if len(sys.argv) > 1 else 'edicao/ep01.json')
