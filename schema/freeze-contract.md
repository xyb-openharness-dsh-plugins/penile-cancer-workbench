# 数据层冻结合同（小茎宝 PeniPal · 阴茎癌工作台）

- **冻结基准迁移**：`schema/0001_initial.sql`（同步镜像至 `schema/schema.sql`，sha256: `33fc4a38897e97b5e193815650331c0020e88f3877dacb8d0fb924c2738f7011`）
- **迁移只增不改原则**：已发布的编号迁移文件（`0001_*.sql`）不得原地篡改；后续表结构演进只允许新增 `0002_*.sql` 及以上递增迁移，并由 `schema_migrations` 记录 `sha256` 账本。
- **0 判读列红线**：全库禁用 `eligible`、`suitability`、`match_score`、`risk_level`、`diagnosis`、`stage_inferred` 等判读或推算列；AJCC TNM 分期、HPV16/p16 分型、DSLNB 与腹股沟淋巴结影像结论均仅作病历原话照录。
- **私密三出口隔离**：`feelings_logs` 默认 `is_private = 1`；看板摘要、复诊导出、AI 对话上下文三个出口强制走 `lib/privacy.mjs` 的 `filterPublicRecords()`。
