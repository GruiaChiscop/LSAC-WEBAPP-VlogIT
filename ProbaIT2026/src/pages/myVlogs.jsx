import { CircularProgress, Container, Stack, Typography } from "@mui/material";
import { Navigate, useLocation } from "react-router-dom";
import { useCurrentUser } from "../auth.js";
import VlogBrowser from "../components/VlogBrowser.jsx";

export default function MyVlogs() {
    const location = useLocation();
    const { data: user, isPending } = useCurrentUser();

    if (user === null) {
        return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />;
    }

    return (
        <Container maxWidth="md">
            <Stack spacing={3} sx={{ my: 4 }}>
                <Typography variant="h4" component="h1">
                    Vlogurile mele
                </Typography>
                {isPending ? (
                    <CircularProgress aria-label="Se încarcă" />
                ) : (
                    <VlogBrowser endpoint="/api/vlogs/mine" queryKey={{ author: user._id }}
                        searchLabel="Caută în vlogurile mele" emptyText="Nu ai postat încă niciun vlog." />
                )}
            </Stack>
        </Container>
    );
}
