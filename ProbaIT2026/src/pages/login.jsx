import {
    Container,
    TextField,
    Button,
    Alert,
    Typography,
    Stack,
    Checkbox,
    FormControlLabel,
    Link as MuiLink
} from "@mui/material";
import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Link, useLocation, Navigate, useNavigate } from "react-router-dom";
import { apiFetch } from "../api.js";
import { signIn, useCurrentUser } from "../auth.js";

export default function Login() {
    const navigate = useNavigate();
    const { state } = useLocation();
    const queryClient = useQueryClient();
    const { data: currentUser } = useCurrentUser();
    const [identifier, setIdentifier] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const formValid = identifier.trim() !== "" && password !== "";

    const handleSubmit = async e => {
        e.preventDefault();
        if (!formValid) return;
        setError("");
        setLoading(true);
        try {
            const data = await apiFetch("/api/auth/login", {
                method: "POST",
                body: JSON.stringify({ identifier, password }),
            });
            await signIn(queryClient, data.token);
            navigate(state?.from || "/", { replace: true });
        } catch (err) {
            setError(err.message);
            setLoading(false);
        }
    };

    if (currentUser && !loading) {
        return <Navigate to="/" replace />;
    }

    return (
        <Container maxWidth="sm">
            <Stack component="form" spacing={2} sx={{ my: 4 }} onSubmit={handleSubmit} noValidate>
                <Typography variant="h4" component="h1">
                    Autentificare
                </Typography>
                <Typography>
                    Intră în cont ca să poți posta, comenta și aprecia vloguri.
                </Typography>
                {error && <Alert severity="error">{error}</Alert>}
                <TextField label="Email sau nume de utilizator" value={identifier} onChange={e => setIdentifier(e.target.value)}
                    autoComplete="username" autoCapitalize="none" spellCheck={false} required fullWidth />
                <TextField type={showPassword ? "text" : "password"} label="Parola" value={password} onChange={e => setPassword(e.target.value)}
                    autoComplete="current-password" required fullWidth />
                <FormControlLabel
                    control={<Checkbox checked={showPassword} onChange={e => setShowPassword(e.target.checked)} />}
                    label="Arată parola"
                />
                <Button type="submit" variant="contained" size="large" disabled={!formValid || loading}>
                    {loading ? "Se verifică informațiile..." : "Intră în cont"}
                </Button>
                <Typography>
                    Nu ai cont? <MuiLink component={Link} to="/register">Creează un cont</MuiLink>
                </Typography>
            </Stack>
        </Container>
    );
}
