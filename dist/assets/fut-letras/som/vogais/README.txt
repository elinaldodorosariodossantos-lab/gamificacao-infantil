Fut-Letras: narracao local das vogais, revisao Daniel 2

Arquivos a.wav, e.wav, i.wav, o.wav, u.wav: voz sintetizada Microsoft Daniel, portugues brasileiro, Windows.Media.SpeechSynthesis.
Frase unica, ritmo -5%, pausa de 140ms antes da vogal e sem enfase artificial. E e O usam pronuncia aberta.
Audio PCM mono a 16000 Hz, formato nativo do sintetizador; sem aumento artificial de frequencia ou alteracao da velocidade de reproducao.
Finalizacao: preserva 60ms antes da fala e 160ms depois, pequenos fades de 6ms e normalizacao de pico a -2 dBFS.
Nao sao gravacoes humanas nem uma voz neural.

Regerar no Windows com Microsoft Daniel instalada e Node.js disponivel:
powershell -File scripts/generate-fut-vowel-audio.ps1
O script chama scripts/normalize-fut-vowel-audio.mjs.

Os arquivos sao locais e funcionam sem servico externo de narracao. A alternativa do navegador prioriza vozes brasileiras naturais ou Daniel quando disponiveis. Mudo, pausa, repeticao e saida continuam respeitados.
