param([string]$VoiceName='Microsoft Maria Desktop')
$ErrorActionPreference='Stop'
Add-Type -AssemblyName System.Speech
$outputFolder=Join-Path $PSScriptRoot '../dist/assets/fut-letras/som/vogais'
New-Item -ItemType Directory -Path $outputFolder -Force | Out-Null
$speaker=New-Object System.Speech.Synthesis.SpeechSynthesizer
try {
 $speaker.SelectVoice($VoiceName)
 $sounds=@{a=[char]0x00E1;e=[char]0x00E9;i='i';o=[char]0x00F3;u='u'}
 foreach($key in @('a','e','i','o','u')){
  $speaker.SetOutputToWaveFile((Join-Path $outputFolder ($key+'.wav')))
  $ssml='<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xml:lang="pt-BR"><prosody rate="-10%">Acerte a vogal.<break time="250ms"/><emphasis level="moderate">'+$sounds[$key]+'!</emphasis></prosody></speak>'
  $speaker.SpeakSsml($ssml)
  $speaker.SetOutputToNull()
 }
}finally{$speaker.Dispose()}
