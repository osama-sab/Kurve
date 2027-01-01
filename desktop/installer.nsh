; Kurve among the programs offered by "Open with" for the data files it reads, without becoming their own program (DESKTOP_SPEC D.2).
!macro kurveType EXT
  WriteRegStr SHCTX "Software\Classes\Applications\${APP_EXECUTABLE_FILENAME}\SupportedTypes" ".${EXT}" ""
!macroend
!macro customInstall
  WriteRegStr SHCTX "Software\Classes\Applications\${APP_EXECUTABLE_FILENAME}" "FriendlyAppName" "Kurve"
  WriteRegStr SHCTX "Software\Classes\Applications\${APP_EXECUTABLE_FILENAME}\shell\open\command" "" '"$INSTDIR\${APP_EXECUTABLE_FILENAME}" "%1"'
  !insertmacro kurveType "csv"
  !insertmacro kurveType "txt"
  !insertmacro kurveType "tsv"
  !insertmacro kurveType "dat"
  !insertmacro kurveType "asc"
  !insertmacro kurveType "xy"
  !insertmacro kurveType "prn"
  !insertmacro kurveType "dpt"
  !insertmacro kurveType "tka"
  !insertmacro kurveType "spe"
  !insertmacro kurveType "n42"
  !insertmacro kurveType "jdx"
  !insertmacro kurveType "dx"
  !insertmacro kurveType "jcm"
  !insertmacro kurveType "spc"
  !insertmacro kurveType "xlsx"
  !insertmacro kurveType "xlsm"
  !insertmacro kurveType "0"
!macroend
!macro customUnInstall
  DeleteRegKey SHCTX "Software\Classes\Applications\${APP_EXECUTABLE_FILENAME}"
!macroend
