<?php
declare(strict_types=1);
header('Content-Type: text/html; charset=UTF-8');
echo str_replace('__API_BASE__', 'api.php?path=', file_get_contents(__DIR__ . '/admin.html'));
