const supabase = require("../config/supabase");

async function getHealth(req, res) {
	let database = "disconnected";
	try {
		const { error } = await supabase.from("games").select("id").limit(1);
		if (!error) {
			database = "connected";
		}
	} catch {
		database = "disconnected";
	}

	return res.status(200).json({
		status: "ok",
		uptime: process.uptime(),
		timestamp: new Date().toISOString(),
		database,
	});
}

module.exports = { getHealth };
