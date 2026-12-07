import { Button, MenuItem, Pagination, Stack, TextField, Typography } from "@mui/material";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { apiFetch } from "../api.js";
import { formatCount } from "../format.js";
import VlogList from "./VlogList.jsx";

const PAGE_SIZES = [10, 30, 50, 100];

const pageItemLabel = (type, page, selected) => {
    if (type === "page") return selected ? `Pagina ${page}, pagina curentă` : `Mergi la pagina ${page}`;
    if (type === "previous") return "Pagina anterioară";
    if (type === "next") return "Pagina următoare";
    if (type === "first") return "Prima pagină";
    return "Ultima pagină";
};

function SearchForm({ search, label, onSearch }) {
    const [value, setValue] = useState(search);

    const handleSubmit = e => {
        e.preventDefault();
        onSearch(value.trim());
    };

    return (
        <Stack component="form" role="search" aria-label={label} onSubmit={handleSubmit}
            direction={{ xs: "column", sm: "row" }} spacing={2} sx={{ alignItems: { sm: "flex-start" } }}>
            <TextField type="search" label="Caută după titlu" value={value}
                onChange={e => setValue(e.target.value)} fullWidth />
            <Button type="submit" variant="contained" size="large" sx={{ py: 1.75 }}>
                Caută
            </Button>
            {search && (
                <Button size="large" sx={{ py: 1.75 }} onClick={() => onSearch("")}>
                    Șterge căutarea
                </Button>
            )}
        </Stack>
    );
}

export default function VlogBrowser({ endpoint, queryKey, searchLabel, emptyText, showAuthor = false }) {
    const [params, setParams] = useSearchParams();
    const pageSize = PAGE_SIZES.includes(Number(params.get("size"))) ? Number(params.get("size")) : PAGE_SIZES[0];
    const page = Math.max(Number.parseInt(params.get("page"), 10) || 1, 1);
    const search = params.get("q") ?? "";

    const query = useQuery({
        queryKey: ["vlogs", { ...queryKey, page, pageSize, search }],
        queryFn: () => apiFetch(`${endpoint}?${new URLSearchParams({ page, pageSize, search })}`),
        placeholderData: keepPreviousData,
    });

    const total = query.data?.total ?? 0;
    const pageCount = Math.max(Math.ceil(total / pageSize), 1);

    const update = (changes, options) => {
        const next = { q: search, size: pageSize, page, ...changes };
        setParams(Object.fromEntries(Object.entries({
            q: next.q,
            size: next.size === PAGE_SIZES[0] ? "" : next.size,
            page: next.page === 1 ? "" : next.page,
        }).filter(([, value]) => value !== "")), options);
    };

    useEffect(() => {
        if (query.data && page > pageCount) update({ page: pageCount }, { replace: true });
    });

    const status = query.data && [
        formatCount(total, "Un vlog", "vloguri"),
        search && `cu „${search}” în titlu`,
        total > 0 && `· pagina ${page} din ${pageCount}`,
    ].filter(Boolean).join(" ");

    return (
        <>
            <SearchForm key={search} search={search} label={searchLabel} onSearch={q => update({ q, page: 1 })} />

            <Stack direction={{ xs: "column", sm: "row" }} spacing={2} sx={{ alignItems: { sm: "center" }, justifyContent: "space-between" }}>
                <Typography role="status">
                    {status}
                    {query.isFetching && !query.isPending && " · se încarcă..."}
                </Typography>
                <TextField select label="Vloguri pe pagină" value={pageSize}
                    onChange={e => update({ size: Number(e.target.value), page: 1 })} sx={{ minWidth: 180 }}>
                    {PAGE_SIZES.map(size => <MenuItem key={size} value={size}>{size}</MenuItem>)}
                </TextField>
            </Stack>

            <VlogList query={query} vlogs={query.data?.vlogs} showAuthor={showAuthor}
                emptyText={search ? `Niciun vlog nu are „${search}” în titlu.` : emptyText} />

            {pageCount > 1 && (
                <Pagination count={pageCount} page={Math.min(page, pageCount)}
                    onChange={(e, value) => update({ page: value })}
                    getItemAriaLabel={pageItemLabel} aria-label="Paginile vlogurilor"
                    showFirstButton showLastButton sx={{ alignSelf: "center" }} />
            )}
        </>
    );
}
