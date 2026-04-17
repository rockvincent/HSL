@echo off
echo:
echo:
echo:
echo:
echo:
echo ***********************************************************
echo *                 Installing node modules                 *
echo ***********************************************************

REM This plugin will execute npm install command
call mvn exec:exec@tradeui-install

echo:
echo:
echo:
echo:
echo:
echo ***********************************************************
echo *                      Building tradeui                   *
echo ***********************************************************

REM This plugin will build the client-tradeui which will generate the dist/TRADEUI folder.
REM The ui.build argument need to be changed manually to either production/development. 
call mvn exec:exec@tradeui-build -Dui.build=%1

echo:
echo:
echo:
echo:
echo:
echo ***********************************************************
echo *                       Copying dist                      *
echo ***********************************************************

REM This plugin will copy from source dist/TRADEUI folder to target doc_root/content/TRADEUI
call mvn resources:copy-resources@tradeui-copy-dist

echo:
echo:
echo:
echo:
echo:
echo ***********************************************************
echo *             Copying Core Localization Files             *
echo ***********************************************************

REM This plugin will copy the Core Localization Files folder...
call mvn resources:copy-resources@tradeui-copy-core-localization-files
