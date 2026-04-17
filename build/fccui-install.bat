REM setting the heap size to ~ 10 GB 
set NODE_OPTIONS="--max_old_space_size=10240"

if exist "..\client-fccui\node_modules\" (
  echo node_modules exist 
) else (
	pushd "..\client-fccui"
	call npm install
	popd
)