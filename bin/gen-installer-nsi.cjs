const { name, title, version } = require('../tinyjs.json');

const publisher = 'NightDreamCN';
const webSite = 'https://github.com/NightDreamCN/MoeKoeMusicLite';
const uninstallMessage = '你真的要离 $(^Name) 而去吗？QAQ';
const uninstalledMessage = 'ヾ(￣▽￣)Bye~Bye~ $(^Name) 已卸载。愿你终有一天能和重要的人重逢。';

const path = require('node:path');
const projectRoot = process.cwd();
const outName = path.join('nsis', 'installer.nsi');

const outFile = path.resolve(projectRoot, outName);
const nsiDir = path.dirname(outFile);

const content = `!include MUI2.nsh
!include Sections.nsh

Unicode true
SetCompressor lzma
RequestExecutionLevel admin

!define PRODUCT_NAME "${title}"
!define PRODUCT_VERSION "${version}"
!define PRODUCT_PUBLISHER "${publisher}"
!define PRODUCT_WEB_SITE "${webSite}"
!define PRODUCT_EXE "${name}.exe"
!define PRODUCT_DIR_REGKEY "Software\\Microsoft\\Windows\\CurrentVersion\\App Paths\\\${PRODUCT_EXE}"
!define PRODUCT_UNINST_KEY "Software\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\\${PRODUCT_NAME}"

Name "\${PRODUCT_NAME} \${PRODUCT_VERSION}"
OutFile "..\\\${PRODUCT_NAME}_Setup_v\${PRODUCT_VERSION}.exe"
InstallDir "$PROGRAMFILES64\\\${PRODUCT_NAME}"
InstallDirRegKey HKLM "\${PRODUCT_DIR_REGKEY}" ""

VIProductVersion "${version}.0"
VIAddVersionKey /LANG=1033 "ProductName" "\${PRODUCT_NAME}"
VIAddVersionKey /LANG=2052 "ProductName" "\${PRODUCT_NAME}"
VIAddVersionKey /LANG=1028 "ProductName" "\${PRODUCT_NAME}"
VIAddVersionKey /LANG=1033 "FileVersion" "${version}.0"
VIAddVersionKey /LANG=2052 "FileVersion" "${version}.0"
VIAddVersionKey /LANG=1028 "FileVersion" "${version}.0"
VIAddVersionKey /LANG=1033 "FileDescription" "\${PRODUCT_NAME} Installer"
VIAddVersionKey /LANG=2052 "FileDescription" "\${PRODUCT_NAME} Installer"
VIAddVersionKey /LANG=1028 "FileDescription" "\${PRODUCT_NAME} Installer"
VIAddVersionKey /LANG=1033 "CompanyName" "${publisher}"
VIAddVersionKey /LANG=2052 "CompanyName" "${publisher}"
VIAddVersionKey /LANG=1028 "CompanyName" "${publisher}"
VIAddVersionKey /LANG=1033 "LegalCopyright" "Copyright (c) ${publisher}"
VIAddVersionKey /LANG=2052 "LegalCopyright" "Copyright (c) ${publisher}"
VIAddVersionKey /LANG=1028 "LegalCopyright" "Copyright (c) ${publisher}"
VIAddVersionKey /LANG=1033 "Comments" "${webSite}"
VIAddVersionKey /LANG=2052 "Comments" "${webSite}"
VIAddVersionKey /LANG=1028 "Comments" "${webSite}"

!define MUI_ICON ".\\assets\\win-installer.ico"
!define MUI_UNICON ".\\assets\\win-installer.ico"
!define MUI_ABORTWARNING
!define MUI_UNABORTWARNING
!define MUI_FINISHPAGE_RUN "$INSTDIR\\${name}.exe"

Var StartMenuFolder
!define MUI_STARTMENUPAGE_DEFAULTFOLDER "\${PRODUCT_NAME}"
!define MUI_STARTMENUPAGE_REGISTRY_ROOT HKLM
!define MUI_STARTMENUPAGE_REGISTRY_KEY "Software\\\${PRODUCT_NAME}"
!define MUI_STARTMENUPAGE_REGISTRY_VALUENAME "StartMenuFolder"
!define MUI_LANGDLL_REGISTRY_ROOT HKLM
!define MUI_LANGDLL_REGISTRY_KEY "Software\\\${PRODUCT_NAME}"
!define MUI_LANGDLL_REGISTRY_VALUENAME "InstallerLanguage"

!insertmacro MUI_PAGE_WELCOME
!insertmacro MUI_PAGE_LICENSE "..\\LICENSE"
!insertmacro MUI_PAGE_DIRECTORY
!insertmacro MUI_PAGE_STARTMENU Application $StartMenuFolder
!insertmacro MUI_PAGE_INSTFILES
!insertmacro MUI_PAGE_FINISH

!insertmacro MUI_UNPAGE_INSTFILES

!insertmacro MUI_LANGUAGE "English"
!insertmacro MUI_LANGUAGE "SimpChinese"
!insertmacro MUI_LANGUAGE "TradChinese"

!define PRODUCT_MUTEX_NAME "$(^Name)"
!ifndef NSIS_PTR_SIZE & SYSTYPE_PTR
  !define SYSTYPE_PTR i
!else
  !define /ifndef SYSTYPE_PTR p
!endif

!macro SingleInstanceMutex
  System::Call 'KERNEL32::CreateMutex(\${SYSTYPE_PTR}0, i1, t"\${PRODUCT_MUTEX_NAME}")?e'
  Pop $0
  IntCmpU $0 183 0 single_instance_launch single_instance_launch
    StrCpy $3 ""
  single_instance_findloop:
  FindWindow $3 "#32770" "" "" $3
  StrCmp 0 $3 single_instance_abort
    StrLen $0 "$(^UninstallCaption)"
  IntOp $0 $0 + 1
  System::Call 'USER32::GetWindowText(\${SYSTYPE_PTR}r3, t.r0, ir0)'
  StrCmp $0 "$(^UninstallCaption)" single_instance_windowfound ""
    StrLen $0 "$(^SetupCaption)"
  IntOp $0 $0 + 1
  System::Call 'USER32::GetWindowText(\${SYSTYPE_PTR}r3, t.r0, ir0)'
  StrCmp $0 "$(^SetupCaption)" single_instance_windowfound single_instance_findloop
  single_instance_windowfound:
  SendMessage $3 0x112 0xF120 0 /TIMEOUT=2000
  System::Call 'USER32::SetForegroundWindow(\${SYSTYPE_PTR}r3)'
  single_instance_abort:
  Abort
  single_instance_launch:
!macroend

!include sec_main.nsh

Section "-StartMenuShortcut" SEC_STARTMENU_SHORTCUT
  !insertmacro MUI_STARTMENU_WRITE_BEGIN Application
  CreateDirectory "$SMPROGRAMS\\\$StartMenuFolder"
  CreateShortcut "$SMPROGRAMS\\\$StartMenuFolder\\\${PRODUCT_NAME}.lnk" "$INSTDIR\\\${PRODUCT_EXE}"
  CreateShortcut "$SMPROGRAMS\\\$StartMenuFolder\\Uninstall.lnk" "$INSTDIR\\Uninstall.exe"
  !insertmacro MUI_STARTMENU_WRITE_END
SectionEnd

Section "DesktopShortcut" SEC_DESKTOP_SHORTCUT
  CreateShortcut "$DESKTOP\\\${PRODUCT_NAME}.lnk" "$INSTDIR\\\${PRODUCT_EXE}"
SectionEnd

Section "-Post"
  WriteUninstaller "$INSTDIR\\Uninstall.exe"

  WriteRegStr HKLM "Software\\\${PRODUCT_NAME}" "InstallDir" "$INSTDIR"
  WriteRegStr HKLM "\${PRODUCT_DIR_REGKEY}" "" "$INSTDIR\\\${PRODUCT_EXE}"
  WriteRegStr HKLM "\${PRODUCT_DIR_REGKEY}" "Path" "$INSTDIR"

  WriteRegStr HKLM "\${PRODUCT_UNINST_KEY}" "DisplayName" "\${PRODUCT_NAME}"
  WriteRegStr HKLM "\${PRODUCT_UNINST_KEY}" "DisplayVersion" "${version}.0"
  WriteRegStr HKLM "\${PRODUCT_UNINST_KEY}" "DisplayIcon" "$INSTDIR\${PRODUCT_EXE}"
  WriteRegStr HKLM "\${PRODUCT_UNINST_KEY}" "InstallLocation" "$INSTDIR"
  WriteRegStr HKLM "\${PRODUCT_UNINST_KEY}" "Publisher" "\${PRODUCT_PUBLISHER}"
  WriteRegStr HKLM "\${PRODUCT_UNINST_KEY}" "URLInfoAbout" "\${PRODUCT_WEB_SITE}"
  WriteRegStr HKLM "\${PRODUCT_UNINST_KEY}" "UninstallString" "$\\"$INSTDIR\\Uninstall.exe$\\""
  WriteRegStr HKLM "\${PRODUCT_UNINST_KEY}" "QuietUninstallString" "$\\"$INSTDIR\\Uninstall.exe$\\" /S"

  SectionGetSize \${SEC_MAIN} $0
  WriteRegDWORD HKLM "\${PRODUCT_UNINST_KEY}" "EstimatedSize" $0
SectionEnd

Function .onInit
  InitPluginsDir
  !insertmacro SingleInstanceMutex
  !insertmacro MUI_LANGDLL_DISPLAY
FunctionEnd

Function un.onInit
  InitPluginsDir
  !insertmacro SingleInstanceMutex
  MessageBox MB_ICONQUESTION|MB_YESNO|MB_DEFBUTTON2 "${uninstallMessage}" /SD IDYES IDYES +2
    Abort
FunctionEnd

!include sec_uninst.nsh

Function un.onUninstSuccess
  HideWindow
  MessageBox MB_ICONINFORMATION|MB_OK "${uninstalledMessage}" /SD IDOK
FunctionEnd
`;

const fs = require('node:fs');
fs.mkdirSync(nsiDir, { recursive: true });
fs.writeFileSync(outFile, content, 'utf8');

require('./gen-sec-main');
require('./gen-sec-uninst');
