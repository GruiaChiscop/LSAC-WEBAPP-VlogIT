export const dateFormat = new Intl.DateTimeFormat("ro", { dateStyle: "long" });

export const formatLikes = n => {
    if (n === 1) return "o apreciere";
    const lastTwo = n % 100;
    return n >= 20 && (lastTwo === 0 || lastTwo >= 20) ? `${n} de aprecieri` : `${n} aprecieri`;
};
