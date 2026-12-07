import { AppBar, Box, Button, Link as MuiLink, Stack, Toolbar, Typography } from "@mui/material";
import { useQueryClient } from "@tanstack/react-query";
import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { signOut, useCurrentUser } from "../auth.js";

const navButtonSx = { "&[aria-current=page]": { textDecoration: "underline", textUnderlineOffset: 6 } };

export default function Layout() {
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    const { data: user, isPending } = useCurrentUser();

    const logout = () => {
        signOut(queryClient);
        navigate("/", { replace: true });
    };

    return (
        <>
            <MuiLink href="#main"
                sx={{ position: "absolute", left: -9999, "&:focus": { left: 16, top: 16, zIndex: 9999, p: 1, bgcolor: "background.paper" } }}>
                Sari la conținutul principal
            </MuiLink>
            <AppBar position="static" component="header">
                <Toolbar sx={{ gap: 2, flexWrap: "wrap" }}>
                    <Typography variant="h6" component={Link} to="/" color="inherit" sx={{ textDecoration: "none", flexGrow: 1 }}>
                        Vlog IT
                    </Typography>
                    <Stack component="nav" aria-label="Meniu principal" direction="row" spacing={1}>
                        {!isPending && (user ? (
                            <>
                                <Button component={NavLink} to="/my-vlogs" color="inherit" sx={navButtonSx}>
                                    Vlogurile mele
                                </Button>
                                <Button component={NavLink} to="/profile" color="inherit" sx={navButtonSx}>
                                    Profil ({user.username})
                                </Button>
                                <Button color="inherit" onClick={logout}>Ieși din cont</Button>
                            </>
                        ) : (
                            <>
                                <Button component={NavLink} to="/login" color="inherit" sx={navButtonSx}>Intră în cont</Button>
                                <Button component={NavLink} to="/register" end color="inherit" sx={navButtonSx}>Creează cont</Button>
                            </>
                        ))}
                    </Stack>
                </Toolbar>
            </AppBar>
            <Box component="main" id="main" tabIndex={-1} sx={{ outline: "none" }}>
                <Outlet />
            </Box>
        </>
    );
}
