#!/bin/bash
echo "🚀 Starte Marketing Zeiterfassung..."
echo ""

# Backend starten
echo "📦 Backend (Port 3001)..."
cd backend && node server.js &
BACKEND_PID=$!

sleep 1

# Frontend starten
echo "🎨 Frontend (Port 5173)..."
cd ../frontend && npm run dev &
FRONTEND_PID=$!

echo ""
echo "✅ App läuft!"
echo "   Frontend: http://localhost:5173"
echo "   Backend:  http://localhost:3001"
echo ""
echo "Zum Beenden: Ctrl+C"

trap "kill $BACKEND_PID $FRONTEND_PID 2>/dev/null; echo 'Gestoppt.'" EXIT
wait
