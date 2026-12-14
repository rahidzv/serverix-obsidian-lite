<?php

namespace Pterodactyl\Exceptions\Service\Theme;

use Pterodactyl\Exceptions\DisplayException;

class LogoUploadException extends DisplayException
{
    public static function directoryNotWritable(string $directory): self
    {
        return new self(sprintf('The branding directory "%s" is not writable by the web server.', $directory));
    }

    public static function moveFailed(string $name, \Throwable $previous): self
    {
        return new self(sprintf('Unable to store the uploaded logo "%s".', $name), $previous);
    }
}
