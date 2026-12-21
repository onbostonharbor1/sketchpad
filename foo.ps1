# ============================================================
# Bundle-Sketchpad.ps1
#
# Collects Sketchpad source files into text documents
# for architectural analysis.
#
# Original files are never modified.
# ============================================================

# Directory containing this script.
$Root = $PSScriptRoot

# Maximum output file size: 40 MB.
$MaxBytes = 40 * 1024 * 1024

# Source file extensions to include.
$Extensions = @(
    ".js",
    ".mjs",
    ".cjs",
    ".html",
    ".css",
    ".json",
    ".md"
)

# Directories to exclude from traversal.
$ExcludedDirectories = @(
    ".git",
    "node_modules",
    "dist",
    "build",
    "coverage"
)

# Output naming.
$BundlePrefix = "Sketchpad-Source"
$BundleNumber = 0
$CurrentBytes = 0
$Writer = $null
$Encoding = New-Object System.Text.UTF8Encoding($false)

# ------------------------------------------------------------
# Find source files recursively.
#
# Excluded directories are not traversed.
# ------------------------------------------------------------

function Get-SourceFiles {
    param(
        [string]$Folder
    )

    foreach ($Item in Get-ChildItem -LiteralPath $Folder -Force) {

        # Ignore symbolic links and similar reparse points.
        if ($Item.Attributes -band
            [System.IO.FileAttributes]::ReparsePoint) {
            continue
        }

        if ($Item.PSIsContainer) {

            if ($ExcludedDirectories -contains $Item.Name) {
                continue
            }

            Get-SourceFiles -Folder $Item.FullName
        }
        else {

            if ($Extensions -contains $Item.Extension.ToLowerInvariant()) {
                $Item
            }
        }
    }
}

# ------------------------------------------------------------
# Open the next output bundle.
# ------------------------------------------------------------

function Open-NextBundle {

    if ($script:Writer -ne $null) {
        $script:Writer.Dispose()
    }

    $script:BundleNumber++

    $Name = "{0}-{1:D3}.txt" -f `
        $BundlePrefix, $script:BundleNumber

    $Path = Join-Path $Root $Name

    $script:Writer = [System.IO.StreamWriter]::new(
        $Path,
        $false,
        $Encoding
    )

    $script:CurrentBytes = 0
}

# ------------------------------------------------------------
# Main processing.
# ------------------------------------------------------------

$Files = @(Get-SourceFiles -Folder $Root |
    Sort-Object FullName)

$FileCount = 0

try {

    foreach ($File in $Files) {

        # Construct repository-relative path.
        $RelativePath = $File.FullName.Substring(
            $Root.Length
        ).TrimStart('\', '/')

        # Read complete source file.
        $Content = [System.IO.File]::ReadAllText(
            $File.FullName
        )

        # Construct a clearly identifiable file boundary.
        $Header = @"

============================================================
FILE: $RelativePath
============================================================

"@

        $Footer = "`r`n"

        $Block = $Header + $Content + $Footer

        # Calculate actual UTF-8 byte count.
        $BlockBytes = $Encoding.GetByteCount($Block)

        # Never split an individual source file.
        if ($BlockBytes -gt $MaxBytes) {
            throw "Source file exceeds bundle size: $RelativePath"
        }

        # Open first bundle or another when necessary.
        if (
            $Writer -eq $null -or
            ($CurrentBytes + $BlockBytes) -gt $MaxBytes
        ) {
            Open-NextBundle
        }

        # Append source file to current bundle.
        $Writer.Write($Block)

        $CurrentBytes += $BlockBytes
        $FileCount++
    }

}
finally {

    if ($Writer -ne $null) {
        $Writer.Dispose()
    }
}

# ------------------------------------------------------------
# Report results.
# ------------------------------------------------------------

Write-Host ""
Write-Host "Sketchpad source bundling complete."
Write-Host "Source files: $FileCount"
Write-Host "Output bundles: $BundleNumber"
Write-Host "Location: $Root"
