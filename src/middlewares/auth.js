export function isAuthenticated(req, res, next) {
    if (!req.session.user) return res.redirect("/login");
    next();
}

export function authorize(...roles) {
    return (req, res, next) => {
        if (!req.session.user) {
            return res.redirect("/login");
        }

        if (!roles.includes(req.session.user.role)) {
            return res.status(403).render("error", {
                message: "You are not allowed to access this page",
                user: req.session.user || null
            });
        }

        next();
    };
}