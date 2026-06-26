.PHONY: help up down logs restart dev build \
        migration.generate migration.run migration.revert migration.show \
        db.reset db.shell install lint test

# Biến mặc định — có thể override: make migration.generate name=AddPhoneColumn
name ?= Migration

# ─── Help ─────────────────────────────────────────────────────────────────────
help: ## Hiển thị danh sách lệnh
	@grep -E '^[a-zA-Z_.-]+:.*##' $(MAKEFILE_LIST) \
		| awk 'BEGIN {FS = ":.*##"}; {printf "  \033[36m%-28s\033[0m %s\n", $$1, $$2}'

# ─── Docker Compose ───────────────────────────────────────────────────────────
up: ## Khởi động MySQL (background)
	sudo docker compose up -d
	@echo "✅ MySQL đang chạy. Chờ healthcheck..."
	@sudo docker compose ps

down: ## Dừng và xóa containers
	sudo docker compose down

logs: ## Xem logs của MySQL (Ctrl+C để thoát)
	sudo docker compose logs -f mysql

restart: ## Restart MySQL container
	sudo docker compose restart mysql

# ─── App ──────────────────────────────────────────────────────────────────────
dev: ## Chạy NestJS development server (hot reload)
	npm run start:dev

build: ## Build production bundle
	npm run build

install: ## Cài đặt npm dependencies
	npm install

lint: ## Lint và auto-fix
	npm run lint

test: ## Chạy unit tests
	npm run test

# ─── Migration ────────────────────────────────────────────────────────────────
migration.generate: ## Tạo migration mới  |  make migration.generate name=TenMigration
	npm run migration:generate -- src/database/migrations/$(shell date +%s)-$(name)

migration.run: ## Chạy tất cả pending migrations
	npm run migration:run

migration.revert: ## Revert migration gần nhất
	npm run migration:revert

migration.show: ## Xem trạng thái tất cả migrations
	npm run migration:show

# ─── Database ─────────────────────────────────────────────────────────────────
db.reset: ## Xóa toàn bộ data và khởi động lại MySQL
	sudo docker compose down -v
	sudo docker compose up -d
	@echo "⚠️  Database đã được reset. Chạy 'make migration.run' để tạo lại schema."

db.shell: ## Mở MySQL shell trong container
	sudo docker compose exec mysql mysql -u trainticket -ptrainticket123 trainticket_db
