; Kurve among the programs offered by "Open with" for the data files it reads, without becoming their own program (DESKTOP_SPEC D.2).
!macro kurveType EXT
  WriteRegStr SHCTX "Software\Classes\Applications\${APP_EXECUTABLE_FILENAME}\SupportedTypes" ".${EXT}" ""
!macroend
; A double-click's command with the program's path in quotes: electron-builder writes it without, and a user's folder may have a space.
!macro kurveOpens PROGID
  WriteRegStr SHCTX "Software\Classes\${PROGID}\shell\open\command" "" '"$INSTDIR\${APP_EXECUTABLE_FILENAME}" "%1"'
!macroend
!macro customInstall
  !insertmacro kurveOpens "Kurve project"
  !insertmacro kurveOpens "Kurve loop"
  !insertmacro kurveOpens "Kurve loop run"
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
  !insertmacro kurveType "tif"
  !insertmacro kurveType "tiff"
  !insertmacro kurveType "0"
!macroend
; The file type given back: electron-builder takes away what Kurve is, and leaves the ending pointing at it. Another program's since is left alone.
!macro kurveLeaves EXT PROGID
  ReadRegStr $R9 SHCTX "Software\Classes\.${EXT}" ""
  ${if} $R9 == "${PROGID}"
    DeleteRegValue SHCTX "Software\Classes\.${EXT}" ""
  ${endif}
  DeleteRegValue SHCTX "Software\Classes\.${EXT}\OpenWithProgids" "${PROGID}"
  DeleteRegKey /ifempty SHCTX "Software\Classes\.${EXT}\OpenWithProgids"
  DeleteRegKey /ifempty SHCTX "Software\Classes\.${EXT}"
!macroend
!macro customUnInstall
  !insertmacro kurveLeaves "kurve" "Kurve project"
  !insertmacro kurveLeaves "kurveloop" "Kurve loop"
  !insertmacro kurveLeaves "kurverun" "Kurve loop run"
  DeleteRegKey SHCTX "Software\Classes\Applications\${APP_EXECUTABLE_FILENAME}"
!macroend
