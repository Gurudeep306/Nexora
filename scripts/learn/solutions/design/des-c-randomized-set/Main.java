import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        String[] t = new String(System.in.readAllBytes()).trim().split("\\s+");
        int q = Integer.parseInt(t[0]), p = 1;
        ArrayList<Long> arr = new ArrayList<>();
        HashMap<Long, Integer> pos = new HashMap<>();      // element -> its index in arr
        StringBuilder sb = new StringBuilder();
        while (q-- > 0) {
            String op = t[p++];
            long x = Long.parseLong(t[p++]);
            if (op.equals("insert")) {
                if (pos.containsKey(x)) { sb.append("false\n"); continue; }
                pos.put(x, arr.size()); arr.add(x);
                sb.append("true\n");
            } else if (op.equals("remove")) {
                Integer i = pos.get(x);
                if (i == null) { sb.append("false\n"); continue; }
                long last = arr.get(arr.size() - 1);
                arr.set(i, last); pos.put(last, i);        // fill the hole with the last element
                arr.remove(arr.size() - 1); pos.remove(x);
                sb.append("true\n");
            } else {
                sb.append(x < arr.size() ? arr.get((int) x).toString() : "-1").append('\n');
            }
        }
        System.out.print(sb);
    }
}
