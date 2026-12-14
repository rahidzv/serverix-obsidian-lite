import styled from 'styled-components/macro';
import tw from 'twin.macro';

const SubNavigation = styled.div`
    ${tw`w-full overflow-x-auto`};

    & > div {
        ${tw`flex items-center text-sm mx-auto px-4 py-4 gap-1`};
        max-width: 1200px;

        & > a,
        & > div {
            ${tw`inline-flex items-center gap-2 py-2 px-4 rounded-xl no-underline whitespace-nowrap transition-all duration-200`};
            border: 1px solid transparent;
            color: rgba(255, 255, 255, 0.5);

            &:hover {
                ${tw`text-white`};
                background-color: rgba(255, 255, 255, 0.05);
            }

            &:active,
            &.active {
                ${tw`text-white`};
                border-color: rgba(255, 255, 255, 0.1);
                background-image: linear-gradient(
                    to right,
                    rgb(var(--color-primary-600) / 0.35),
                    rgb(var(--color-accent-600) / 0.12)
                );
            }

            [data-theme='light'] & {
                color: #475569;

                &:hover {
                    background-color: #f1f5f9;
                    color: #0f172a;
                }

                &:active,
                &.active {
                    background-image: none;
                    background-color: rgb(var(--color-primary-500) / 0.12);
                    border-color: rgb(var(--color-primary-500) / 0.3);
                    color: rgb(var(--color-primary-700));
                    font-weight: 600;
                }
            }
        }
    }
`;

export default SubNavigation;
