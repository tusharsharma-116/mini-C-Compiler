@echo off
set PATH=%PATH%;..\tools\win_flex_bison

echo Building Parser...
win_bison -d parser.y

echo Building Lexer...
win_flex lexer.l

echo Compiling C Code...
gcc main.c ast.c lex.yy.c parser.tab.c -o compiler.exe

if %ERRORLEVEL% equ 0 (
    echo Build successful: compiler.exe
) else (
    echo Build failed.
)
