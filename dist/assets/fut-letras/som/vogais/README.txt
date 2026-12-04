Fut-Letras: narracao local das vogais

Arquivos a.wav, e.wav, i.wav, o.wav, u.wav: voz sintetizada em portugues brasileiro (Microsoft Maria Desktop, Windows System.Speech).
Cada arquivo pronuncia "Acerte a vogal", faz uma pausa de 250ms e pronuncia a vogal destacada. E e O usam a pronuncia aberta.
Nao sao gravacoes de uma pessoa real.

Regerar no Windows com a voz instalada:
powershell -File scripts/generate-fut-vowel-audio.ps1

Os arquivos sao usados localmente pelo jogo. Se o navegador impedir a reproducao ou houver falha de carregamento, existe alternativa pela voz pt-BR do dispositivo. A reproducao respeita mudo, pausa, repeticao e saida do jogo.
