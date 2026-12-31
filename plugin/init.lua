-- WezTerm: the build queue at the right of the tab bar. How to use it: README.md
if vim then return end -- Neovim runs every file in plugin/ by itself; its part is lua/loadcap.lua

local wezterm = require 'wezterm'
local M = {}
local home = wezterm.home_dir
-- A desktop app can start with a shorter PATH than a terminal has.
local programs = { 'loadcap', home .. '/.local/bin/loadcap', '/opt/homebrew/bin/loadcap', '/usr/local/bin/loadcap', '/home/linuxbrew/.linuxbrew/bin/loadcap' }
local text, looked = '', 0

local function look()
  for _, program in ipairs(programs) do
    -- pcall: a program that isn't there raises an error
    local ran, _, out = pcall(wezterm.run_child_process, { program, 'status', '--json' })
    if ran then
      local read, answer = pcall(wezterm.json_parse, out)
      local counts = read and type(answer) == 'table' and answer.counts or {}
      local parts = {}
      if (counts.running or 0) > 0 then table.insert(parts, string.format('%d running', counts.running)) end
      if (counts.queued or 0) > 0 then table.insert(parts, string.format('%d waiting', counts.queued)) end
      return #parts > 0 and 'loadcap: ' .. table.concat(parts, ', ') or ''
    end
  end
  return ''
end

--- "loadcap: 2 running, 1 waiting", or an empty text. Call it in an event such as update-status. It looks every 15 seconds.
function M.text()
  if os.time() - looked >= 15 then
    looked = os.time()
    text = look()
  end
  return text
end

--- Shows the text at the right of the tab bar.
function M.apply_to_config(_)
  wezterm.on('update-status', function(window)
    local now = M.text()
    window:set_right_status(now ~= '' and now .. ' ' or '')
  end)
end

return M
