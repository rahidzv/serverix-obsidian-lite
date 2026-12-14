import styled, { css } from 'styled-components/macro';
import tw from 'twin.macro';

export interface Props {
    isLight?: boolean;
    hasError?: boolean;
}

const light = css<Props>`
    ${tw`text-neutral-100`};
    background-color: rgba(255, 255, 255, 0.08);

    &:disabled {
        background-color: rgba(255, 255, 255, 0.04);
    }
`;

const checkboxStyle = css<Props>`
    ${tw`bg-neutral-700 cursor-pointer appearance-none inline-block align-middle select-none flex-shrink-0 w-4 h-4 border border-neutral-500 rounded`};
    color: rgb(var(--color-primary-500));
    color-adjust: exact;
    background-origin: border-box;
    transition: all 75ms linear, box-shadow 25ms linear;

    &:checked {
        ${tw`border-transparent bg-no-repeat bg-center`};
        background-image: url("data:image/svg+xml,%3csvg viewBox='0 0 16 16' fill='white' xmlns='http://www.w3.org/2000/svg'%3e%3cpath d='M5.707 7.293a1 1 0 0 0-1.414 1.414l2 2a1 1 0 0 0 1.414 0l4-4a1 1 0 0 0-1.414-1.414L7 8.586 5.707 7.293z'/%3e%3c/svg%3e");
        background-color: currentColor;
        background-size: 100% 100%;
    }

    &:focus {
        ${tw`outline-none`};
        border-color: rgb(var(--color-primary-500));
        box-shadow: 0 0 0 2px rgb(var(--color-primary-500) / 0.35);
    }
`;

const inputStyle = css<Props>`
    resize: none;
    ${tw`appearance-none outline-none w-full min-w-0`};
    ${tw`p-3 border rounded-xl text-sm transition-all duration-150`};
    ${tw`text-neutral-100 shadow-none focus:ring-0`};
    background-color: rgba(255, 255, 255, 0.05);
    border-color: rgba(255, 255, 255, 0.1);

    &::placeholder {
        ${tw`text-neutral-400`};
    }

    &:hover:not(:disabled):not(:read-only) {
        border-color: rgba(255, 255, 255, 0.2);
    }

    & + .input-help {
        ${tw`mt-1 text-xs`};
        ${(props) => (props.hasError ? tw`text-red-200` : tw`text-neutral-200`)};
    }

    &:required,
    &:invalid {
        ${tw`shadow-none`};
    }

    &:not(:disabled):not(:read-only):focus {
        ${tw`ring-2`};
        --tw-ring-color: rgb(var(--color-primary-500) / 0.4);
        border-color: rgb(var(--color-primary-500) / 0.5);
        ${(props) => props.hasError && tw`border-red-300 ring-red-200`};
    }

    &:disabled {
        ${tw`opacity-75`};
    }

    ${(props) => props.isLight && light};
    ${(props) => props.hasError && tw`text-red-100 border-red-400 hover:border-red-300`};
`;

const Input = styled.input<Props>`
    &:not([type='checkbox']):not([type='radio']) {
        ${inputStyle};
    }

    &[type='checkbox'],
    &[type='radio'] {
        ${checkboxStyle};

        &[type='radio'] {
            ${tw`rounded-full`};
        }
    }
`;
const Textarea = styled.textarea<Props>`
    ${inputStyle}
`;

export { Textarea };
export default Input;
