!ifndef BUILD_UNINSTALLER
  !macro customHeader
    Function RequireChirpClosed
      chirp_check:
        ${nsProcess::FindProcess} "${APP_EXECUTABLE_FILENAME}" $0
        ${nsProcess::Unload}
        StrCmp $0 0 chirp_running
        Return
      chirp_running:
        MessageBox MB_RETRYCANCEL|MB_ICONEXCLAMATION|MB_DEFBUTTON2 "Chirp is still running. Choose Quit from the Chirp tray icon, then click Retry to continue Setup." /SD IDCANCEL IDRETRY chirp_check
        SetErrorLevel 1602
        Quit
    FunctionEnd
  !macroend

  !macro customInit
    Call RequireChirpClosed
  !macroend

  !macro customCheckAppRunning
    Call RequireChirpClosed
  !macroend
!endif

!macro customInstall
  WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Run" "Chirp" '"$INSTDIR\Chirp.exe"'
!macroend
!macro customUnInstall
  DeleteRegValue HKCU "Software\Microsoft\Windows\CurrentVersion\Run" "Chirp"
!macroend
