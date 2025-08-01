app.get("/admin/stats", async (req, res) => {
    const total = await Token.countDocuments();
    const used = await Token.countDocuments({ used: true });

    const all = await Token.find({ used: false });
    const expired = all.filter(t => Date.now() - new Date(t.createdAt) > 2 * 60 * 1000).length;

    res.json({ total, used, expired });
});
