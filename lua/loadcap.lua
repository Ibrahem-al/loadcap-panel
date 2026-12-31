-- Neovim 0.10 or newer: the build queue as a text for the status line. How to use it: README.md
local M = {}
local text, timer = '', nil

local function look()
  -- pcall: vim.system raises an error when loadcap isn't installed
  local started = pcall(vim.system, { 'loadcap', 'status', '--json' }, { text = true, timeout = 8000 }, function(done)
    local read, answer = pcall(vim.json.decode, done.stdout or '')
    local counts = read and type(answer) == 'table' and answer.counts or {}
    local parts = {}
    if (counts.running or 0) > 0 then table.insert(parts, counts.running .. ' running') end
    if (counts.queued or 0) > 0 then table.insert(parts, counts.queued .. ' waiting') end
    local new = #parts > 0 and 'loadcap: ' .. table.concat(parts, ', ') or ''
    if new ~= text then
      text = new
      vim.schedule(function() vim.cmd.redrawstatus({ bang = true }) end)
    end
  end)
  if not started then text = '' end
end

--- "loadcap: 2 running, 1 waiting", or an empty text. The first call starts looking, every 15 seconds.
function M.line()
  if not timer then
    timer = vim.uv.new_timer()
    timer:start(0, 15000, vim.schedule_wrap(look))
  end
  return text
end

return M
