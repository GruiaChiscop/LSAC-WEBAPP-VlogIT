import { Alert, Button, MenuItem, Stack, TextField } from "@mui/material";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { isValidPhoneNumber, parsePhoneNumber } from "libphonenumber-js";
import { apiFetch } from "../api.js";
import { countries } from "../countries.js";

function splitPhone(phone) {
    if (!phone) return { country: "RO", national: "" };
    const parsed = parsePhoneNumber(phone);
    return parsed.country
        ? { country: parsed.country, national: parsed.formatNational() }
        : { country: "RO", national: phone };
}

export default function EditAccountForm({ user, onDone }) {
    const queryClient = useQueryClient();
    const initialPhone = splitPhone(user.phone);
    const [username, setUsername] = useState(user.username);
    const [surname, setSurname] = useState(user.surname);
    const [name, setName] = useState(user.name);
    const [email, setEmail] = useState(user.email);
    const [country, setCountry] = useState(initialPhone.country);
    const [phone, setPhone] = useState(initialPhone.national);

    const usernameValid = !username.includes("@");
    const mailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    const phoneValid = phone.trim() === "" || isValidPhoneNumber(phone, country);
    const formValid = username.trim() && usernameValid && name.trim() && surname.trim() && mailValid && phoneValid;

    const save = useMutation({
        mutationFn: body => apiFetch("/api/auth/me", { method: "PATCH", body: JSON.stringify(body) }),
        onSuccess: updated => {
            queryClient.setQueryData(["me"], updated);
            queryClient.invalidateQueries({ queryKey: ["vlogs"] });
            onDone(true);
        },
    });

    const handleSubmit = e => {
        e.preventDefault();
        if (!formValid) return;
        save.mutate({
            username, name, surname, email,
            phone: phone.trim() ? parsePhoneNumber(phone, country).number : "",
        });
    };

    return (
        <Stack component="form" spacing={2} onSubmit={handleSubmit} noValidate>
            {save.error && <Alert severity="error">{save.error.message}</Alert>}
            <TextField label="Nume de utilizator" value={username} onChange={e => setUsername(e.target.value)}
                error={!usernameValid}
                helperText={usernameValid ? "Numele care apare pe site" : "Numele de utilizator nu poate conține @."}
                autoComplete="username" autoFocus required fullWidth />
            <TextField label="Nume" value={surname} onChange={e => setSurname(e.target.value)}
                error={!surname.trim()} helperText={!surname.trim() ? "Numele este obligatoriu." : ""}
                autoComplete="family-name" required fullWidth />
            <TextField label="Prenume" value={name} onChange={e => setName(e.target.value)}
                error={!name.trim()} helperText={!name.trim() ? "Prenumele este obligatoriu." : ""}
                autoComplete="given-name" required fullWidth />
            <TextField type="email" label="Adresa de email" value={email} onChange={e => setEmail(e.target.value)}
                error={!mailValid} helperText={!mailValid ? "Adresa de email nu este validă." : ""}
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
                    helperText={!phoneValid ? "Numărul de telefon nu este valid pentru țara aleasă." : "Lasă gol ca să ștergi numărul."}
                    autoComplete="tel-national" fullWidth />
            </Stack>
            <Stack direction="row" spacing={2}>
                <Button type="submit" variant="contained" disabled={!formValid || save.isPending}>
                    {save.isPending ? "Se salvează..." : "Salvează"}
                </Button>
                <Button onClick={() => onDone(false)} disabled={save.isPending}>
                    Anulează
                </Button>
            </Stack>
        </Stack>
    );
}
