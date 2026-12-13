$ErrorActionPreference = 'Stop'
$instance = Join-Path (Split-Path -Parent $PSScriptRoot) '.mysql'
$config = Join-Path $instance 'my.ini'
$server = Join-Path $instance 'mysql-8.4.13.1-winx64/bin/mysqld.exe'

if (!(Test-Path -LiteralPath $config) -or !(Test-Path -LiteralPath $server)) {
    throw 'Local MySQL files are missing. See the MySQL section in README.md.'
}

& $server "--defaults-file=$config" --console
exit $LASTEXITCODE
