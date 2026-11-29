/**
 * A picture address cut to a size. Pexels pictures are resized by their server;
 * every other picture is returned as it is and cropped by CSS.
 */
export const sized = (url: string | null | undefined, w = 900, h?: number) => {
    if (!url) return '';
    if (!url.startsWith('https://images.pexels.com/')) return url;
    const [base] = url.split('?');
    return `${base}?auto=compress&cs=tinysrgb&w=${w}${h ? `&h=${h}&fit=crop` : ''}`;
};
