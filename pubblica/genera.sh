#!/bin/bash
# Rigenera il sito con i bandi del momento. Se i dati mancano o sono troppo pochi, resta quello di prima.
# Va lanciato dalla copia del repo sul server, dopo ogni pubblicazione e una volta al giorno.
set -e
cd "$(dirname "$0")/.."
curl -fsS -m 60 https://jazz42.org/bandi/dati -o ../dati.json
node genera.js ../dati.json ../sito-nuovo
rsync -a --delete ../sito-nuovo/ ../sito/
