import styled from 'styled-components/macro';
import tw from 'twin.macro';

export default styled.div<{ $hoverable?: boolean }>`
    ${tw`flex rounded-2xl no-underline text-neutral-200 items-center p-4 border transition-all duration-200 overflow-hidden`};
    background-color: rgba(255, 255, 255, 0.05);
    border-color: rgba(255, 255, 255, 0.1);
    backdrop-filter: blur(12px);

    ${(props) =>
        props.$hoverable !== false &&
        `
        &:hover {
            background-color: rgba(255, 255, 255, 0.08);
            border-color: rgb(var(--color-primary-500) / 0.4);
        }
    `};

    & .icon {
        ${tw`rounded-xl w-16 flex items-center justify-center p-3`};
        color: rgb(var(--color-primary-200));

        [data-theme='light'] & {
            background-image: none;
            background-color: rgb(var(--color-primary-500) / 0.1);
            color: rgb(var(--color-primary-600));
        }
        background-image: linear-gradient(
            to bottom right,
            rgb(var(--color-primary-600) / 0.4),
            rgb(var(--color-accent-600) / 0.2)
        );
    }
`;
