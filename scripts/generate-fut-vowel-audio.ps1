param([string]$VoiceName='Microsoft Daniel')
$ErrorActionPreference='Stop'
Add-Type -AssemblyName System.Runtime.WindowsRuntime
$synthType=[Windows.Media.SpeechSynthesis.SpeechSynthesizer,Windows.Media.SpeechSynthesis,ContentType=WindowsRuntime]
$speaker=New-Object Windows.Media.SpeechSynthesis.SpeechSynthesizer
$asTask=[System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object { $_.Name -eq 'AsTask' -and $_.IsGenericMethod -and $_.GetGenericArguments().Count -eq 1 -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation`1' } | Select-Object -First 1
$outputFolder=[System.IO.Path]::GetFullPath((Join-Path $PSScriptRoot '../dist/assets/fut-letras/som/vogais'))
New-Item -ItemType Directory -Path $outputFolder -Force | Out-Null
try {
 $voice=$synthType::AllVoices | Where-Object { $_.DisplayName -eq $VoiceName -and $_.Language -eq 'pt-BR' } | Select-Object -First 1
 if(-not $voice){throw 'A voz brasileira solicitada nao esta instalada no Windows.'}
 $speaker.Voice=$voice
 $sounds=@{a=[char]0x00E1;e=[char]0x00E9;i='i';o=[char]0x00F3;u='u'}
 foreach($key in @('a','e','i','o','u')){
  $ssml='<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xml:lang="pt-BR"><prosody rate="-5%"><s>Acerte a vogal<break time="140ms"/>'+ $sounds[$key] +'.</s></prosody></speak>'
  $operation=$speaker.SynthesizeSsmlToStreamAsync($ssml)
  $task=$asTask.MakeGenericMethod([Windows.Media.SpeechSynthesis.SpeechSynthesisStream]).Invoke($null,@($operation))
  $stream=$task.GetAwaiter().GetResult()
  $readStream=[System.IO.WindowsRuntimeStreamExtensions]::AsStreamForRead($stream)
  $memory=New-Object System.IO.MemoryStream
  try{$readStream.CopyTo($memory);[System.IO.File]::WriteAllBytes((Join-Path $outputFolder ($key+'.wav')),$memory.ToArray())}finally{$memory.Dispose();$readStream.Dispose();$stream.Dispose()}
 }
}finally{$speaker.Dispose()}
node (Join-Path $PSScriptRoot 'normalize-fut-vowel-audio.mjs')
if($LASTEXITCODE -ne 0){throw 'Falha ao finalizar os audios.'}
