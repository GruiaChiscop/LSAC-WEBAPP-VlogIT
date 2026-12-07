export const dateFormat = new Intl.DateTimeFormat("ro", { dateStyle: "long" });

export const formatCount = (n, one, many) => {
    if (n === 1) return one;
    const lastTwo = n % 100;
    return n >= 20 && (lastTwo === 0 || lastTwo >= 20) ? `${n} de ${many}` : `${n} ${many}`;
};

    export const formatLikes = n => formatCount(n, "o apreciere", "aprecieri");
