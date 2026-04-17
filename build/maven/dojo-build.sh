#!/bin/bash
echo -e "\n\n\n\n\n"

echo "***********************************************************"
echo "*                     Dojo Clean                          *"
echo "***********************************************************"

# Cleans all generated files and empties generated folders
mvn clean:clean@dojo-clean

echo -e "\n\n\n\n\n"

echo "***********************************************************"
echo "*               Client javascript copy                    *"
echo "***********************************************************"

# Copy client Javascript resources
mvn resources:copy-resources@client-javascript-copy

echo -e "\n\n\n\n\n"

echo "***********************************************************"
echo "*                         Lint                            *"
echo "***********************************************************"

echo  "Validating the custom JavaScript code and build profile, with LINT."
echo  "Location: $1" 	  	
echo  "You should also run the JavaScript unit tests in your browser, using the URL"
echo  "http://localhost:8080/content/js-src/misys/tests/runTests.html"
mvn exec:exec@lint1
mvn exec:exec@lint2
mvn exec:exec@lint3

echo -e "\n\n\n\n\n"

echo "***********************************************************"
echo "*                      Dojo Build                         *"
echo "***********************************************************"

# Build, compress and obfuscates the Dojo layers and custom code/css.
echo "Building, validating, compressing and obfuscating the Dojo layers and custom JavaScript code."
mvn antrun:run@dojo-build
