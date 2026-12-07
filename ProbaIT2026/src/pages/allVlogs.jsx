import { Container, Stack, Typography } from "@mui/material";
import VlogBrowser from "../components/VlogBrowser.jsx";

export default function AllVlogs() {
    return (
        <Container maxWidth="md">
            <Stack spacing={3} sx={{ my: 4 }}>
                <Typography variant="h4" component="h1">
                    Toate vlogurile
                </Typography>
                <VlogBrowser endpoint="/api/vlogs/all" queryKey={{ all: true }} showAuthor
                    searchLabel="Caută în toate vlogurile" emptyText="Nu a fost postat încă niciun vlog." />
            </Stack>
        </Container>
    );
}
