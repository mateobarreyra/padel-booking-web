.PHONY: up down db-up db-wait

API_DIR := ../padel-booking-api
DB_CONTAINER := padel_db
API_PORT := 3000
WEB_PORT := 5173

## Levanta DB, API en segundo plano (espera /health) y Frontend Vite
up: db-up db-wait
	@echo "-> API:      http://localhost:$(API_PORT)"
	@echo "-> Frontend: http://localhost:$(WEB_PORT)"
	@echo "-> Presioná Ctrl+C para detener todo."
	@bash -c '\
		set -e; \
		API_PID=""; \
		cleanup() { \
			echo -e "\n-> Deteniendo servicios..."; \
			if [ -n "$$API_PID" ]; then kill $$API_PID >/dev/null 2>&1 || true; fi; \
			docker stop $(DB_CONTAINER) >/dev/null 2>&1 || true; \
			exit 0; \
		}; \
		trap cleanup INT TERM EXIT; \
		if curl -sf http://localhost:$(API_PORT)/health >/dev/null 2>&1; then \
			echo "-> La API ya está corriendo en el puerto $(API_PORT)."; \
		else \
			echo "-> Iniciando API Rails en $(API_DIR)..."; \
			(cd $(API_DIR) && bundle exec rails db:prepare && bundle exec rails s -p $(API_PORT)) & \
			API_PID=$$!; \
			echo "-> Esperando a que la API responda en /health..."; \
			until curl -sf http://localhost:$(API_PORT)/health >/dev/null 2>&1; do \
				if ! kill -0 $$API_PID >/dev/null 2>&1; then \
					echo "-> ERROR: La API Rails se cerró al iniciar. Revisá los logs arriba."; \
					exit 1; \
				fi; \
				sleep 1; \
			done; \
		fi; \
		echo "-> API lista. Iniciando Vite..."; \
		npm run dev -- --port $(WEB_PORT) \
	'

db-up:
	@echo "-> Levantando contenedor PostgreSQL ($(DB_CONTAINER))..."
	@docker start $(DB_CONTAINER) >/dev/null 2>&1 || \
		docker run -d --name $(DB_CONTAINER) \
			-e POSTGRES_USER=postgres \
			-e POSTGRES_PASSWORD=postgres \
			-p 5432:5432 postgres:16-alpine

db-wait:
	@echo "-> Esperando a que PostgreSQL responda..."
	@until docker exec $(DB_CONTAINER) pg_isready -U postgres >/dev/null 2>&1; do \
		sleep 1; \
	done
	@echo "-> PostgreSQL listo."

down:
	@docker stop $(DB_CONTAINER) >/dev/null 2>&1 || true