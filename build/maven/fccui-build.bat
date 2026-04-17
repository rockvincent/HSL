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
call mvn exec:exec@fccui-install

echo:
echo:
echo:
echo:
echo:
echo ***********************************************************
echo *                      Building fccui                     *
echo ***********************************************************

REM This plugin will build the client-fccui which will generate the dist/FCCUI folder.
REM The ui.build argument neeed to be changed manually to either production/development. 
call mvn exec:exec@fccui-build -Dui.build=%1

echo:
echo:
echo:
echo:
echo:
echo ***********************************************************
echo *                       Copying dist                      *
echo ***********************************************************

REM This plugin will copy from source dist/FCCUI folder to target doc_root/content/FCCUI
call mvn resources:copy-resources@fccui-copy-dist
