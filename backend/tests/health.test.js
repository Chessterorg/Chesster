const assert = require("node:assert");
const { describe, it, mock } = require("node:test");

describe("GET /api/health", () => {
	it("returns 200 with status ok and database connected when Supabase succeeds", async () => {
		const supabase = require("../config/supabase");
		mock.method(supabase, "from", () => ({
			select: () => ({
				limit: async () => ({ data: [{ id: 1 }], error: null }),
			}),
		}));

		const { getHealth } = require("../controllers/healthController");
		let statusCode = 0;
		let body = null;
		const res = {
			status(code) {
				statusCode = code;
				return this;
			},
			json(payload) {
				body = payload;
				return this;
			},
		};

		await getHealth({}, res);

		assert.strictEqual(statusCode, 200);
		assert.strictEqual(body.status, "ok");
		assert.strictEqual(typeof body.uptime, "number");
		assert.strictEqual(typeof body.timestamp, "string");
		assert.strictEqual(body.database, "connected");
		mock.restoreAll();
	});

	it("returns 200 with database disconnected when Supabase errors", async () => {
		const supabase = require("../config/supabase");
		mock.method(supabase, "from", () => ({
			select: () => ({
				limit: async () => ({ data: null, error: new Error("connection failed") }),
			}),
		}));

		const { getHealth } = require("../controllers/healthController");
		let statusCode = 0;
		let body = null;
		const res = {
			status(code) {
				statusCode = code;
				return this;
			},
			json(payload) {
				body = payload;
				return this;
			},
		};

		await getHealth({}, res);

		assert.strictEqual(statusCode, 200);
		assert.strictEqual(body.status, "ok");
		assert.strictEqual(body.database, "disconnected");
		mock.restoreAll();
	});
});
