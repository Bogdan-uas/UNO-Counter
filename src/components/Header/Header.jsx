import css from './Header.module.css';

const Header = ({
    setIsFullRestartModalOpen,
    setIsResetPointsModalOpen,
    isDeleteLocked = false,
    isResetLocked = false,
}) => {

    return (
        <header className={css.header}>
            <p className={css.logo}>
                <img className={css.logo_icon} src="/icons/uno-icon.svg" alt="" width="32" height="32" />
                <span className={css.logo_text}>UNO Counter</span>
            </p>
            <div className={css.bottom_buttons}>
                <button
                    className={`${css.restart_button} ${isResetLocked ? css.locked : ""}`}
                    onClick={setIsResetPointsModalOpen}
                    disabled={isResetLocked}
                >
                    Reset all points?
                </button>
                <button
                    className={`${css.restart_button} ${isDeleteLocked ? css.locked : ""}`}
                    onClick={setIsFullRestartModalOpen}
                    disabled={isDeleteLocked}
                >
                    Delete all players?
                </button>
            </div>
        </header>
    );
};

export default Header;
