import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringTokenizer st = new StringTokenizer(br.readLine());
        int n = Integer.parseInt(st.nextToken()), k = Integer.parseInt(st.nextToken());
        HashMap<String, Integer> cnt = new HashMap<>();
        st = new StringTokenizer(br.readLine());
        for (int i = 0; i < n; i++) cnt.merge(st.nextToken(), 1, Integer::sum);
        List<Map.Entry<String, Integer>> e = new ArrayList<>(cnt.entrySet());
        e.sort((x, y) -> !x.getValue().equals(y.getValue()) ? y.getValue() - x.getValue() : x.getKey().compareTo(y.getKey()));   // count down, then word up
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < k; i++) sb.append(e.get(i).getKey()).append(' ').append(e.get(i).getValue()).append('\n');
        System.out.print(sb);
    }
}
