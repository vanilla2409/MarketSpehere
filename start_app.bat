@echo off
echo Starting MarketSphere Backend...
cd backend
:: Start the server in a new window so this window can close or move on
start "MarketSphere Server" node index.js
echo Waiting for server to start...
:: Wait 3 seconds to ensure server is up
timeout /t 3 >nul
echo Opening Application...
:: Open the reliable URL that serves both frontend and API
start http://localhost:5000
