@echo off
echo:
echo:
echo:
echo:
echo:

echo ***********************************************************
echo *                     Dojo Clean                          *
echo ***********************************************************

REM Cleans all generated files and empties generated folders
call mvn clean:clean@dojo-clean

echo:
echo:
echo:
echo:
echo:

echo ***********************************************************
echo *               Client javascript copy                    *
echo ***********************************************************

REM Copy client Javascript resources
call mvn resources:copy-resources@client-javascript-copy

echo:
echo:
echo:
echo:
echo:

echo ***********************************************************
echo *                         Lint                            *
echo ***********************************************************

echo  Validating the custom JavaScript code and build profile, with LINT.
echo  Location: %1	  	
echo  You should also run the JavaScript unit tests in your browser, using the URL
echo  http://localhost:8080/content/js-src/misys/tests/runTests.html
call mvn exec:exec@lint1
call mvn exec:exec@lint2
call mvn exec:exec@lint3

echo:
echo:
echo:
echo:
echo:

echo ***********************************************************
echo *                      Dojo Build                         *
echo ***********************************************************

REM Build, compress and obfuscates the Dojo layers and custom code/css.
echo Building, validating, compressing and obfuscating the Dojo layers and custom JavaScript code.
call mvn antrun:run@dojo-build
