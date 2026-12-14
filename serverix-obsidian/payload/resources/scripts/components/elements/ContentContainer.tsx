import styled from 'styled-components/macro';
import tw from 'twin.macro';

const ContentContainer = styled.div`
    ${tw`w-full mx-auto px-4`};
    max-width: 1200px;
`;
ContentContainer.displayName = 'ContentContainer';

export default ContentContainer;
