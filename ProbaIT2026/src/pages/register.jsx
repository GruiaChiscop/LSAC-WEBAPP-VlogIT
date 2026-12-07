import {
    Container,
    TextField,
    Button,
    Alert,
    Typography,
    Stack,
    Checkbox,
    FormControlLabel,
    MenuItem,
    Link as MuiLink
} from "@mui/material";
import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { apiFetch } from "../api.js";
import { signIn, useCurrentUser } from "../auth.js";
import { isValidPhoneNumber, parsePhoneNumber } from "libphonenumber-js";
import { countries } from "../countries.js";

export default function Register() {
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    const { data: currentUser } = useCurrentUser();
    const [name, setName] = useState("");
    const [surname, setSurname] = useState("");
    const [username, setUsername] = useState("");
    const [email, setEmail] = useState("");
    const [country, setCountry] = useState("RO");
    const [phone, setPhone] = useState("");
    const [password, setPassword] = useState("");
    const [password2, setPassword2] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [agreed, setAgreed] = useState(false);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const passwordValid =
        password.length >= 8 &&
        /[A-Z]/.test(password) &&
        /[0-9]/.test(password);
    const passwordMatch = password === password2;
    const usernameValid = !username.includes("@");
    const mailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    const phoneValid = phone.trim() === "" || isValidPhoneNumber(phone, country);
    const formValid =
        username.trim() && usernameValid && name.trim() && surname.trim() &&
        mailValid && phoneValid && passwordValid && passwordMatch && agreed;

    const handleSubmit = async e => {
        e.preventDefault();
        if (!formValid) return;
        setError("");
        setLoading(true);
        try {
            const data = await apiFetch("/api/auth/register", {
                method: "POST",
                body: JSON.stringify({
                    username, name, surname, email, password,
                    phone: phone.trim() ? parsePhoneNumber(phone, country).number : undefined,
                }),
            });
            await signIn(queryClient, data.token);
            navigate("/register/success", { state: { username: data.user.username } });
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
                    Creează un cont
                </Typography>
                <Typography>
                    Pentru a putea posta, trebuie să îți creezi mai întâi un cont. Completează detaliile necesare și apasă butonul de creare.
                </Typography>
                {error && <Alert severity="error">{error}</Alert>}
                <TextField label="Nume de utilizator" value={username} onChange={e => setUsername(e.target.value)} error={!usernameValid}
                    helperText={usernameValid ? "Numele care apare pe site" : "Numele de utilizator nu poate conține @."}
                    autoComplete="username" required fullWidth />
                <TextField label="Nume" value={surname} onChange={e => setSurname(e.target.value)} autoComplete="family-name" required fullWidth />
                <TextField label="Prenume" value={name} onChange={e => setName(e.target.value)} autoComplete="given-name" required fullWidth />
                <TextField type="email" label="Adresa de email" value={email} onChange={e => setEmail(e.target.value)}
                    error={email !== "" && !mailValid}
                    helperText={email !== "" && !mailValid ? "Adresa de email nu este validă." : ""}
                    autoComplete="email" required fullWidth />
                <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
                    <TextField select label="Țara" value={country} onChange={e => setCountry(e.target.value)}
                        autoComplete="country" sx={{ minWidth: { sm: 220 } }}>
                        {countries.map(c => (
                            <MenuItem key={c.code} value={c.code}>{c.name} (+{c.prefix})</MenuItem>
                        ))}
                    </TextField>
                    <TextField type="tel" label="Număr de telefon (opțional)" value={phone} onChange={e => setPhone(e.target.value)}
                        error={!phoneValid}
                        helperText={!phoneValid ? "Numărul de telefon nu este valid pentru țara aleasă." : "Prefixul se adaugă automat după țara aleasă."}
                        autoComplete="tel-national" fullWidth />
                </Stack>
                <TextField type={showPassword ? "text" : "password"} label="Parola" value={password} onChange={e => setPassword(e.target.value)}
                    error={password !== "" && !passwordValid}
                    helperText="Parola trebuie să aibă minimum 8 caractere, să conțină o literă mare și o cifră."
                    autoComplete="new-password" required fullWidth />
                <TextField type={showPassword ? "text" : "password"} label="Reintrodu parola" value={password2} onChange={e => setPassword2(e.target.value)}
                    error={password2 !== "" && !passwordMatch}
                    helperText={
                        password2 === ""
                            ? ""
                            : passwordMatch
                                ? "Parolele se potrivesc."
                                : "Parolele nu coincid."
                    }
                    autoComplete="new-password" required fullWidth />
                <FormControlLabel
                    control={<Checkbox checked={showPassword} onChange={e => setShowPassword(e.target.checked)} />}
                    label="Arată parola"
                />
                <FormControlLabel
                    control={<Checkbox checked={agreed} onChange={e => setAgreed(e.target.checked)} required />}
                    label="Am citit și sunt de acord cu termenii și condițiile Vlog IT"
                />
                <Button type="submit" variant="contained" size="large" disabled={!formValid || loading}>
                    {loading ? "Se creează contul..." : "Creează contul"}
                </Button>
                <Typography>
                    Ai deja cont? <MuiLink component={Link} to="/login">Intră în cont</MuiLink>
                </Typography>
            </Stack>
        </Container>
    );
}
