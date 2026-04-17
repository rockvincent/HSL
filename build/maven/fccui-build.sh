#!/bin/bash
echo -e "\n\n\n\n\n"
echo "***********************************************************"
echo "*                 Installing node modules                 *"
echo "***********************************************************"
# This plugin will execute npm install command
mvn exec:exec@fccui-install
echo -e "\n\n\n\n\n"
echo "***********************************************************"
echo "*                      Building fccui                     *"
echo "***********************************************************"
# This plugin will build the client-fccui which will generate the dist/FCCUI folder.
# The ui.build argument neeed to be changed manually to either production/development. 
mvn exec:exec@fccui-build -Dui.build=$1
echo -e "\n\n\n\n\n"
echo "***********************************************************"
echo "*                       Copying dist                      *"
echo "***********************************************************"
# This plugin will copy from source dist/FCCUI folder to target doc_root/content/FCCUI
mvn resources:copy-resources@fccui-copy-dist