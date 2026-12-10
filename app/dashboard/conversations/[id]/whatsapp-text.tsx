// Renders WhatsApp-style bold: *text* becomes <strong>text</strong>.
// Same rule as WhatsApp: the text right inside the asterisks cannot start or end
// with a space, and bold never crosses a line break. Anything else stays as typed.
// Builds React elements (no HTML strings), so message text is never run as markup.

// The capture group makes split() keep the bold text at the odd indexes.
const BOLD_PATTERN = /\*([^\s*](?:[^*\n]*[^\s*])?)\*/g;

type WhatsAppTextProps = {
    text: string;
};

export default function WhatsAppText({ text }: WhatsAppTextProps) {
    const parts = text.split(BOLD_PATTERN);

    return (
        <>
            {parts.map((part, index) =>
                index % 2 === 1 ? <strong key={index}>{part}</strong> : part
            )}
        </>
    );
}
