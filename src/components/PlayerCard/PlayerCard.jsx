import { useEffect, useRef } from "react";
import CountUp from "react-countup";
import css from "./PlayerCard.module.css";

const onlyDigits = (value) => value.replace(/\D/g, "");

const MODES = [
    { value: "addition", label: "Addition" },
    { value: "subtraction", label: "Subtraction" },
];

const PlayerCard = ({ player, placement, onChange, onApply, onDelete }) => {
    const {
        name,
        isNameEditing,
        nameDraft,
        points,
        prevPoints,
        amount,
        mode,
        isModeMenuOpen,
        note,
        isNoteOpen,
        isNoteEditing,
    } = player;

    const modeMenuRef = useRef(null);
    const noteInputRef = useRef(null);
    const nameInputRef = useRef(null);
    const isNameEditCanceledRef = useRef(false);

    const isSubtraction = mode === "subtraction";
    const isNoteInputShown = isNoteEditing || note === "";

    useEffect(() => {
        if (!isModeMenuOpen) return;

        const handleMouseDown = (e) => {
            if (!modeMenuRef.current?.contains(e.target)) {
                onChange({ isModeMenuOpen: false });
            }
        };
        const handleKeyDown = (e) => {
            if (e.key === "Escape") onChange({ isModeMenuOpen: false });
        };

        document.addEventListener("mousedown", handleMouseDown);
        document.addEventListener("keydown", handleKeyDown);
        return () => {
            document.removeEventListener("mousedown", handleMouseDown);
            document.removeEventListener("keydown", handleKeyDown);
        };
    }, [isModeMenuOpen, onChange]);

    useEffect(() => {
        if (isNoteOpen && isNoteEditing) {
            noteInputRef.current?.focus({ preventScroll: true });
        }
    }, [isNoteOpen, isNoteEditing]);

    useEffect(() => {
        if (isNameEditing) {
            isNameEditCanceledRef.current = false;
            nameInputRef.current?.focus();
            nameInputRef.current?.select();
        }
    }, [isNameEditing]);

    const saveName = () => {
        if (isNameEditCanceledRef.current) return;

        onChange({
            name: nameDraft.trim() || name,
            isNameEditing: false,
            nameDraft: "",
        });
    };

    const handleNameKeyDown = (e) => {
        if (e.key === "Enter") {
            saveName();
        } else if (e.key === "Escape") {
            isNameEditCanceledRef.current = true;
            onChange({ isNameEditing: false, nameDraft: "" });
        }
    };

    const toggleNote = () => {
        onChange(
            isNoteOpen
                ? { isNoteOpen: false, isNoteEditing: false }
                : { isNoteOpen: true, isNoteEditing: true }
        );
    };

    const handleNoteBlur = () => {
        onChange(
            note === ""
                ? { isNoteOpen: false, isNoteEditing: false }
                : { isNoteEditing: false }
        );
    };

    return (
        <li className={`${css.card} ${isModeMenuOpen ? css.card_raised : ""}`}>
            <div className={css.main} style={{ border: "2px solid black" }}>
                <p className={css.placement}>#{placement}</p>

                <div className={css.info}>
                    <div className={css.name_row}>
                        {isNameEditing ? (
                            <input
                                ref={nameInputRef}
                                className={css.name_input}
                                type="text"
                                aria-label={`New name for ${name}`}
                                value={nameDraft}
                                onChange={(e) => onChange({ nameDraft: e.target.value })}
                                onBlur={saveName}
                                onKeyDown={handleNameKeyDown}
                            />
                        ) : (
                            <>
                                <p className={css.name}>{name}</p>
                                <button
                                    type="button"
                                    className={css.icon_button}
                                    onClick={() => onChange({ isNameEditing: true, nameDraft: name })}
                                    aria-label={`Edit name of ${name}`}
                                >
                                    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
                                        <path
                                            d="M11 2.5l2.5 2.5L6 12.5 3 13l.5-3L11 2.5z"
                                            fill="none"
                                            stroke="currentColor"
                                            strokeWidth="1.5"
                                            strokeLinejoin="round"
                                        />
                                    </svg>
                                </button>
                                <button
                                    type="button"
                                    className={`${css.icon_button} ${css.delete_button}`}
                                    onClick={onDelete}
                                    aria-label={`Delete ${name}`}
                                >
                                    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
                                        <path
                                            d="M2.5 4h11M6 4V2.5h4V4M4 4l.7 9.5h6.6L12 4M6.5 6.5v4.5M9.5 6.5v4.5"
                                            fill="none"
                                            stroke="currentColor"
                                            strokeWidth="1.5"
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                        />
                                    </svg>
                                </button>
                            </>
                        )}
                    </div>
                    <p className={css.points}>
                        <CountUp
                            start={prevPoints}
                            end={points}
                            duration={1.2}
                            onEnd={() => onChange({ prevPoints: points })}
                            key={points}
                        />{" "}
                        <span className={css.points_label}>pts</span>
                    </p>
                </div>

                <div className={css.controls}>
                    <input
                        className={css.amount_input}
                        type="text"
                        inputMode="numeric"
                        placeholder="0"
                        aria-label={`Points to ${isSubtraction ? "subtract from" : "add to"} ${name}`}
                        value={amount}
                        onChange={(e) => onChange({ amount: onlyDigits(e.target.value) })}
                        onKeyDown={(e) => e.key === "Enter" && onApply()}
                    />

                    <div className={css.split_button} ref={modeMenuRef}>
                        <button
                            type="button"
                            className={css.apply_button}
                            onClick={onApply}
                            disabled={amount === ""}
                            aria-label={isSubtraction ? "Subtract points" : "Add points"}
                        >
                            {isSubtraction ? "−" : "+"}
                        </button>
                        <button
                            type="button"
                            className={css.mode_button}
                            onClick={() => onChange({ isModeMenuOpen: !isModeMenuOpen })}
                            aria-label="Choose mode"
                            aria-haspopup="menu"
                            aria-expanded={isModeMenuOpen}
                        >
                            <svg
                                className={`${css.chevron} ${isModeMenuOpen ? css.chevron_open : ""}`}
                                width="12"
                                height="12"
                                viewBox="0 0 12 12"
                                aria-hidden="true"
                            >
                                <path
                                    d="M2 4l4 4 4-4"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                />
                            </svg>
                        </button>

                        {isModeMenuOpen && (
                            <ul className={css.mode_menu} role="menu">
                                {MODES.map(({ value, label }) => (
                                    <li key={value}>
                                        <button
                                            type="button"
                                            role="menuitemradio"
                                            aria-checked={mode === value}
                                            className={`${css.mode_option} ${mode === value ? css.mode_option_active : ""}`}
                                            onClick={() => onChange({ mode: value, isModeMenuOpen: false })}
                                        >
                                            {label}
                                        </button>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>

                    <button
                        type="button"
                        className={`${css.note_button} ${isNoteOpen ? css.note_button_active : ""}`}
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={toggleNote}
                        aria-label="Toggle note"
                        aria-expanded={isNoteOpen}
                    >
                        ?
                    </button>
                </div>
            </div>

            <div
                className={`${css.note_panel} ${isNoteOpen ? css.note_panel_open : ""}`}
                inert={!isNoteOpen}
            >
                <div className={css.note_clip}>
                    <div className={`${css.note_content} ${note.length > 3 ? css.note_long : ""}`}>
                        {isNoteInputShown ? (
                            <input
                                ref={noteInputRef}
                                className={css.note_input}
                                type="text"
                                inputMode="numeric"
                                placeholder="0"
                                size={Math.max(note.length, 1)}
                                aria-label={`Note for ${name}`}
                                value={note}
                                onChange={(e) => onChange({ note: onlyDigits(e.target.value) })}
                                onBlur={handleNoteBlur}
                                onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()}
                            />
                        ) : (
                            <button
                                type="button"
                                className={css.note_value}
                                onClick={() => onChange({ isNoteEditing: true })}
                            >
                                {note}
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </li>
    );
};

export default PlayerCard;
