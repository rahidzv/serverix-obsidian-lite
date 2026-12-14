import styled, { css } from 'styled-components/macro';
import tw from 'twin.macro';

interface Props {
    hideDropdownArrow?: boolean;
}

const Select = styled.select<Props>`
    ${tw`shadow-none block p-3 pr-8 rounded-lg border w-full text-sm transition-colors duration-150 ease-linear`};

    &,
    &:hover:not(:disabled),
    &:focus {
        ${tw`outline-none`};
    }

    -webkit-appearance: none;
    -moz-appearance: none;
    background-size: 1rem;
    background-repeat: no-repeat;
    background-position-x: calc(100% - 0.75rem);
    background-position-y: center;

    &::-ms-expand {
        display: none;
    }

    & option,
    & optgroup {
        background-color: rgb(var(--color-surface-900));
        color: #e2e8f0;
    }

    & option:checked,
    & option:hover {
        background-color: rgb(var(--color-primary-500) / 0.25);
        color: #ffffff;
    }

    scrollbar-width: thin;
    scrollbar-color: rgb(var(--color-primary-500) / 0.45) transparent;

    &::-webkit-scrollbar {
        width: 10px;
    }

    &::-webkit-scrollbar-track {
        background: transparent;
    }

    &::-webkit-scrollbar-thumb {
        border-radius: 9999px;
        background-color: rgb(var(--color-primary-500) / 0.45);
    }

    &::-webkit-scrollbar-thumb:hover {
        background-color: rgb(var(--color-primary-500) / 0.7);
    }

    ${(props) =>
        !props.hideDropdownArrow &&
        css`
            color: #e2e8f0;
            background-color: rgb(var(--color-surface-850));
            border-color: rgba(255, 255, 255, 0.1);
            background-image: url("data:image/svg+xml;charset=UTF-8,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 20 20'%3e%3cpath fill='%2394A3B8' d='M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z'/%3e%3c/svg%3e ");

            &:hover:not(:disabled),
            &:focus {
                border-color: rgb(var(--color-primary-500) / 0.5);
            }
        `};
`;

export default Select;
