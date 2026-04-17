#!/bin/bash

echo -e "\n\n\n\n\n"
echo "***********************************************************"
echo "*                 Installing node modules                 *"
echo "***********************************************************"
# This plugin will execute npm install command
mvn exec:exec@tradeui-install
echo -e "\n\n\n\n\n"
echo "***********************************************************"
echo "*                      Building tradeui                   *"
echo "***********************************************************"
# This plugin will build the client-tradeui which will generate the dist/TRADEUI folder.
# The ui.build argument need to be changed manually to either production/development. 
mvn exec:exec@tradeui-build -Dui.build=$1
echo -e "\n\n\n\n\n"
echo "***********************************************************"
echo "*                       Copying dist                      *"
echo "***********************************************************"
# This plugin will copy from source dist/TRADEUI folder to target doc_root/content/TRADEUI
mvn resources:copy-resources@tradeui-copy-dist
echo -e "\n\n\n\n\n"
echo "***********************************************************"
echo "*             Copying Core Localization Files             *"
echo "***********************************************************"
# This plugin will copy the Core Localization Files folder...
mvn resources:copy-resources@tradeui-copy-core-localization-files