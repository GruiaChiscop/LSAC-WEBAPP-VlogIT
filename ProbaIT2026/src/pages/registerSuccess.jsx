import {
    Container,
    Typography,
    Stack,
    Button
} from "@mui/material";
import { useEffect, useRef } from "react";
import { Link, Navigate, useLocation } from "react-router-dom";

export default function RegisterSuccess() {
    const { state } = useLocation();
    const headingRef = useRef(null);

    // după navigare, mutăm focusul pe titlu ca cititoarele de ecran să anunțe pagina nouă
    useEffect(() => {
        headingRef.current?.focus();
    }, []);

    // pagina are sens doar imediat după înregistrare; altfel trimitem utilizatorul pe home
    if (!state?.username) {
        return <Navigate to="/" replace />;
    }

    return (
        <Container maxWidth="sm">
            <Stack spacing={2} sx={{ my: 4 }}>
                <Typography variant="h4" component="h1" tabIndex={-1} ref={headingRef} sx={{ outline: "none" }}>
                    Contul a fost creat
                </Typography>
                <Typography>
                    Bine ai venit pe Vlog IT, {state.username}! Acum poți posta și comenta vloguri.
                </Typography>
                <Button component={Link} to="/" variant="contained" size="large">
                    Mergi la pagina principală
                </Button>
            </Stack>
        </Container>
    );
}
