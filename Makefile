.PHONY: up down db-up db-wait api web

API_DIR := ../padel-booking-api
DB_CONTAINER := padel_db
API_PORT := 3000
WEB_PORT := 5173

## Levanta DB, API en segundo plano y Frontend Vite (todo en una sola terminal)
up: db-up db-wait
	@echo "-> Preparando base de datos e iniciando API y Frontend..."
	@echo "-> API:      http://localhost:$(API_PORT)"
	@echo "-> Frontend: http://localhost:$(WEB_PORT)"
	@echo "-> Presioná Ctrl+C para detener todo."
	@bash -c '\
		set -e; \
		cleanup() { \
			echo -e "\n-> Deteniendo API y contenedor $(DB_CONTAINER)..."; \
			kill $$API_PID >/dev/null 2>&1 || true; \
			docker stop $(DB_CONTAINER) >/dev/null 2>&1 || true; \
			exit 0; \
		}; \
		trap cleanup INT TERM EXIT; \
		(cd $(API_DIR) && bundle exec rails db:prepare && bundle exec rails s -p $(API_PORT)) & \
		API_PID=$$!; \
		sleep 2; \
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

## Detiene manualmente el contenedor de la base de datos
down:
	@docker stop $(DB_CONTAINER) >/dev/null 2>&1 || true